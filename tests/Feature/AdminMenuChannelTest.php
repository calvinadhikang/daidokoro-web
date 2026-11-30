<?php

namespace Tests\Feature;

use App\Models\MenuModel;
use App\Models\SalesChannel;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminMenuChannelTest extends TestCase
{
    use RefreshDatabase;

    public function test_menu_master_defaults_to_the_store_catalog(): void
    {
        [$store, $event] = $this->channels();
        $storeMenu = $this->menu('Store Roll', 10000);
        $shared = $this->menu('Shared Bowl', 12000);
        $event->menus()->attach($shared->id, [
            'price_override' => 18000,
            'is_available' => false,
        ]);
        $eventOnly = $this->menu('Event Stick', 9000);
        $eventOnly->salesChannels()->sync([
            $event->id => ['price_override' => null, 'is_available' => true],
        ]);

        $this->actingAsAdmin()
            ->get(route('admin.menus.index'))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('salesChannelId', $store->id)
                ->where('menus', function ($menus) use ($storeMenu, $shared) {
                    $menus = collect($menus);
                    $storeRow = $menus->firstWhere('id', $storeMenu->id);
                    $sharedRow = $menus->firstWhere('id', $shared->id);

                    $this->assertNotNull($storeRow);
                    $this->assertArrayHasKey('addon_groups', $storeRow);
                    $this->assertTrue($storeRow['is_available']);
                    $this->assertSame(10000, $storeRow['price']);
                    $this->assertNotNull($sharedRow);
                    $this->assertTrue($sharedRow['is_available']);
                    $this->assertSame(12000, $sharedRow['price']);
                    $this->assertNull($menus->firstWhere('name', 'Event Stick'));

                    return true;
                }));
    }

    public function test_menu_master_lists_the_selected_event_channel(): void
    {
        [, $event] = $this->channels();
        $shared = $this->menu('Shared Bowl', 12000);
        $event->menus()->attach($shared->id, [
            'price_override' => 18000,
            'is_available' => false,
        ]);
        $this->menu('Store Roll', 10000);

        $this->actingAsAdmin()
            ->get(route('admin.menus.index', ['sales_channel_id' => $event->id]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('salesChannelId', $event->id)
                ->where('menus', function ($menus) use ($shared) {
                    $menus = collect($menus);
                    $sharedRow = $menus->firstWhere('id', $shared->id);

                    $this->assertCount(1, $menus);
                    $this->assertNotNull($sharedRow);
                    $this->assertFalse($sharedRow['is_available']);
                    $this->assertSame(18000, $sharedRow['price']);

                    return true;
                }));
    }

    public function test_invalid_channel_falls_back_to_the_store(): void
    {
        [$store] = $this->channels();

        $this->actingAsAdmin()
            ->get(route('admin.menus.index', ['sales_channel_id' => 999999]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page->where('salesChannelId', $store->id));
    }

    public function test_show_uses_the_selected_channel_availability_and_keeps_the_base_price(): void
    {
        [, $event] = $this->channels();
        $shared = $this->menu('Shared Bowl', 12000);
        $event->menus()->attach($shared->id, [
            'price_override' => 18000,
            'is_available' => false,
        ]);

        $this->actingAsAdmin()
            ->get(route('admin.menus.show', [
                'menuModel' => $shared,
                'sales_channel_id' => $event->id,
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('salesChannelId', $event->id)
                ->where('channelName', 'Bazaar')
                ->where('assignedToChannel', true)
                ->where('menu.price', 12000)
                ->where('menu.is_available', false)
                ->where('priceOverride', 18000)
                ->where('channelPrice', 18000));
    }

    public function test_show_marks_availability_unavailable_when_the_menu_is_not_on_the_channel(): void
    {
        [$store] = $this->channels();
        $eventOnly = $this->menu('Event Stick', 9000);
        $event = SalesChannel::query()->where('type', SalesChannel::TYPE_EVENT)->firstOrFail();
        $eventOnly->salesChannels()->sync([
            $event->id => ['price_override' => null, 'is_available' => true],
        ]);

        $this->actingAsAdmin()
            ->get(route('admin.menus.show', [
                'menuModel' => $eventOnly,
                'sales_channel_id' => $store->id,
            ]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('assignedToChannel', false)
                ->where('menu.is_available', false)
                ->where('priceOverride', null)
                ->where('menu.price', 9000));
    }

    public function test_updating_event_availability_does_not_change_the_store(): void
    {
        [$store, $event] = $this->channels();
        $shared = $this->menu('Shared Bowl', 12000);
        $event->menus()->attach($shared->id, [
            'price_override' => 18000,
            'is_available' => true,
        ]);

        $this->actingAsAdmin()
            ->put(route('admin.menus.update', $shared), [
                'name' => 'Shared Bowl',
                'price' => 12000,
                'is_available' => false,
                'is_recommended' => false,
                'addon_groups' => [],
                'sales_channel_ids' => [$store->id, $event->id],
                'sales_channel_id' => $event->id,
            ])
            ->assertRedirect(route('admin.menus.show', [
                'menuModel' => $shared,
                'sales_channel_id' => $event->id,
            ]));

        $fresh = $shared->fresh();
        $this->assertTrue($fresh->is_available);
        $this->assertTrue($this->pivotAvailable($fresh, $store));
        $this->assertFalse($this->pivotAvailable($fresh, $event));

        $this->actingAsAdmin()
            ->put(route('admin.menus.update', $shared), [
                'name' => 'Shared Bowl',
                'price' => 12000,
                'is_available' => true,
                'is_recommended' => false,
                'addon_groups' => [],
                'sales_channel_ids' => [$store->id, $event->id],
                'sales_channel_id' => $event->id,
            ])
            ->assertRedirect(route('admin.menus.show', [
                'menuModel' => $shared,
                'sales_channel_id' => $event->id,
            ]));

        $fresh = $shared->fresh();
        $this->assertTrue($fresh->is_available);
        $this->assertTrue($this->pivotAvailable($fresh, $store));
        $this->assertTrue($this->pivotAvailable($fresh, $event));
    }

    public function test_saving_a_new_channel_assignment_does_not_copy_the_disabled_checkbox(): void
    {
        [$store, $event] = $this->channels();
        $menu = $this->menu('Store Roll', 10000);

        $this->actingAsAdmin()
            ->put(route('admin.menus.update', $menu), [
                'name' => 'Store Roll',
                'price' => 10000,
                'is_available' => false,
                'is_recommended' => false,
                'addon_groups' => [],
                'sales_channel_ids' => [$store->id, $event->id],
                'sales_channel_id' => $event->id,
            ])
            ->assertRedirect(route('admin.menus.show', [
                'menuModel' => $menu,
                'sales_channel_id' => $event->id,
            ]));

        $fresh = $menu->fresh();
        $this->assertTrue($fresh->is_available);
        $this->assertTrue($this->pivotAvailable($fresh, $store));
        $this->assertTrue($this->pivotAvailable($fresh, $event));
    }

    public function test_create_from_an_event_prechecks_the_store_and_that_event(): void
    {
        [$store, $event] = $this->channels();

        $this->actingAsAdmin()
            ->get(route('admin.menus.create', ['sales_channel_id' => $event->id]))
            ->assertOk()
            ->assertInertia(fn ($page) => $page
                ->where('salesChannelId', $event->id)
                ->where('defaultChannelIds', [$store->id, $event->id]));
    }

    /**
     * @return array{0: SalesChannel, 1: SalesChannel}
     */
    private function channels(): array
    {
        $event = SalesChannel::query()->create([
            'type' => SalesChannel::TYPE_EVENT,
            'name' => 'Bazaar',
            'starts_at' => '2026-12-01',
            'ends_at' => '2026-12-02',
            'closes_store' => false,
        ]);

        return [SalesChannel::store(), $event];
    }

    private function menu(string $name, int $price): MenuModel
    {
        return MenuModel::query()->create([
            'name' => $name,
            'price' => $price,
            'is_available' => true,
        ]);
    }

    private function pivotAvailable(MenuModel $menu, SalesChannel $channel): bool
    {
        return (bool) $menu->salesChannels()
            ->where('sales_channels.id', $channel->id)
            ->first()
            ?->pivot
            ?->is_available;
    }
}
