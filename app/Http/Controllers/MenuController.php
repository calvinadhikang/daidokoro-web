<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Concerns\ManagesMenuImages;
use App\Http\Requests\StoreMenuRequest;
use App\Http\Requests\UpdateMenuRequest;
use App\Models\MenuAddonGroup;
use App\Models\MenuAddonOption;
use App\Models\MenuModel;
use App\Models\SalesChannel;
use App\Services\MenuCatalogService;
use App\Services\MenuImageService;
use App\Services\SalesChannelService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class MenuController extends Controller
{
    use ManagesMenuImages;

    public function __construct(
        private MenuImageService $menuImages,
        private MenuCatalogService $menuCatalog,
        private SalesChannelService $salesChannels,
    ) {}

    public function index(Request $request): Response
    {
        $channel = $this->channelForPage($request);

        return Inertia::render('admin/menus/index', [
            'menus' => $this->menuCatalog->publicBrowsePayload($channel),
            'categories' => $this->menuCatalog->categoriesForBrowse($channel),
            'channels' => $this->channelOptions(),
            'salesChannelId' => $channel->id,
        ]);
    }

    public function create(Request $request): Response
    {
        $channel = $this->channelForPage($request);
        $storeId = $this->salesChannels->store()->id;

        return Inertia::render('admin/menus/create', [
            'channels' => $this->channelOptions(),
            'defaultChannelIds' => $channel->isStore()
                ? [$storeId]
                : [$storeId, $channel->id],
            'salesChannelId' => $channel->id,
        ]);
    }

    public function store(StoreMenuRequest $request): RedirectResponse
    {
        $validated = $request->validated();
        $isAvailable = $request->wantsAvailable();
        $channel = $this->channelForPage($request);

        DB::transaction(function () use ($validated, $request, $isAvailable) {
            $menu = MenuModel::query()->create([
                'name' => $validated['name'],
                'description' => $request->normalizedDescription(),
                'image' => $this->resolveMenuImageUrl($request, $this->menuImages),
                'price' => $validated['price'],
                'pricing_type' => $validated['pricing_type'] ?? MenuModel::PRICING_STANDARD,
                'is_available' => $isAvailable,
                'is_recommended' => $validated['is_recommended'] ?? false,
            ]);

            $this->syncAddonGroups($menu, $validated['addon_groups'] ?? []);
            $this->salesChannels->syncMenuChannels(
                $menu,
                $validated['sales_channel_ids'] ?? [SalesChannel::store()->id],
                $isAvailable,
            );
        });

        return redirect()
            ->route('admin.menus.index', ['sales_channel_id' => $channel->id])
            ->with('success', 'Menu created successfully.');
    }

    public function show(Request $request, MenuModel $menuModel): Response
    {
        $channel = $this->channelForPage($request);
        $menuModel->load(['addonGroups.options', 'salesChannels']);
        $assigned = $menuModel->salesChannels->contains('id', $channel->id);
        $pivot = $menuModel->channelPivot($channel);
        $priceOverride = $pivot?->price_override;
        $menu = $menuModel->toArray();
        unset($menu['sales_channels']);
        $menu['is_available'] = $assigned && $menuModel->effectiveIsAvailable($channel);

        return Inertia::render('admin/menus/show', [
            'menu' => $menu,
            'channels' => $this->channelOptions(),
            'assignedChannelIds' => $menuModel->salesChannels->pluck('id')->all(),
            'salesChannelId' => $channel->id,
            'channelName' => $channel->name,
            'assignedToChannel' => $assigned,
            'priceOverride' => $priceOverride === null ? null : (int) $priceOverride,
            'channelPrice' => $menuModel->effectivePrice($channel),
        ]);
    }

    public function update(UpdateMenuRequest $request, MenuModel $menuModel): RedirectResponse
    {
        $validated = $request->validated();
        $isAvailable = $request->wantsAvailable();
        $channel = $this->channelForPage($request);

        DB::transaction(function () use ($menuModel, $validated, $request, $isAvailable, $channel) {
            $attributes = [
                'name' => $validated['name'],
                'image' => $this->resolveMenuImageUrl($request, $this->menuImages, $menuModel->image),
                'price' => $validated['price'],
                'pricing_type' => $validated['pricing_type'] ?? $menuModel->pricing_type,
                'is_recommended' => $validated['is_recommended'] ?? false,
            ];

            if ($isAvailable) {
                $attributes['is_available'] = true;
            }

            if ($request->hasDescription()) {
                $attributes['description'] = $request->normalizedDescription();
            }

            $menuModel->update($attributes);

            $menuModel->addonGroups()->delete();
            $this->syncAddonGroups($menuModel, $validated['addon_groups'] ?? []);

            $this->salesChannels->saveChannelAvailability(
                $menuModel,
                $channel,
                $isAvailable,
                array_key_exists('sales_channel_ids', $validated)
                    ? ($validated['sales_channel_ids'] ?? [])
                    : null,
            );
        });

        return redirect()
            ->route('admin.menus.show', [
                'menuModel' => $menuModel,
                'sales_channel_id' => $channel->id,
            ])
            ->with('success', 'Menu updated successfully.');
    }

    public function destroy(Request $request, MenuModel $menuModel): RedirectResponse
    {
        $channel = $this->channelForPage($request);
        $this->menuImages->deleteIfStored($menuModel->image);
        $menuModel->delete();

        return redirect()
            ->route('admin.menus.index', ['sales_channel_id' => $channel->id])
            ->with('success', 'Menu deleted successfully.');
    }

    /**
     * Page loads fall back to Toko when the query is missing or the channel
     * is archived. API writes still reject an unknown id via form validation.
     */
    private function channelForPage(Request $request): SalesChannel
    {
        $id = $request->integer('sales_channel_id') ?: null;

        if ($id === null) {
            return $this->salesChannels->store();
        }

        return SalesChannel::query()->active()->find($id) ?? $this->salesChannels->store();
    }

    /**
     * @return list<array{id: int, name: string, type: string}>
     */
    private function channelOptions(): array
    {
        return array_map(
            fn (SalesChannel $channel) => [
                'id' => $channel->id,
                'name' => $channel->name,
                'type' => $channel->type,
            ],
            $this->salesChannels->listForIndex(),
        );
    }

    /**
     * @param  array<int, array<string, mixed>>  $addonGroups
     */
    private function syncAddonGroups(MenuModel $menu, array $addonGroups): void
    {
        foreach ($addonGroups as $groupIndex => $groupData) {
            $group = MenuAddonGroup::query()->create([
                'menu_id' => $menu->id,
                'name' => $groupData['name'],
                'selection_type' => $groupData['selection_type'],
                'is_required' => $groupData['is_required'] ?? false,
                'sort_order' => $groupIndex,
            ]);

            foreach ($groupData['options'] as $optionIndex => $optionData) {
                MenuAddonOption::query()->create([
                    'menu_addon_group_id' => $group->id,
                    'name' => $optionData['name'],
                    'price' => $optionData['price'],
                    'is_available' => $optionData['is_available'] ?? true,
                    'sort_order' => $optionIndex,
                ]);
            }
        }
    }
}
