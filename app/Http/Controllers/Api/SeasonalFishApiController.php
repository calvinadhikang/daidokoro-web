<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreSeasonalFishArrivalRequest;
use App\Http\Requests\StoreSeasonalFishRequest;
use App\Http\Requests\UpdateSeasonalFishArrivalRequest;
use App\Models\SeasonalFish;
use App\Models\SeasonalFishArrival;
use App\Services\SeasonalFishService;
use App\Support\SeasonalFishFormatter;
use Illuminate\Http\JsonResponse;

class SeasonalFishApiController extends Controller
{
    public function __construct(private SeasonalFishService $seasonalFish) {}

    public function index(): JsonResponse
    {
        return response()->json(
            $this->seasonalFish
                ->list()
                ->map(fn (SeasonalFish $fish) => SeasonalFishFormatter::formatListItem($fish))
                ->values()
        );
    }

    public function store(StoreSeasonalFishRequest $request): JsonResponse
    {
        $fish = $this->seasonalFish->create($request->validated('name'));
        $fish->load('latestArrival')->loadCount('arrivals');

        return response()->json([
            'success' => true,
            'message' => 'Seasonal fish created successfully.',
            'fish' => SeasonalFishFormatter::formatListItem($fish),
        ], 201);
    }

    public function show(int $id): JsonResponse
    {
        $fish = SeasonalFish::query()->findOrFail($id);

        return response()->json(
            SeasonalFishFormatter::formatDetail($this->seasonalFish->detail($fish))
        );
    }

    public function storeArrival(StoreSeasonalFishArrivalRequest $request, int $id): JsonResponse
    {
        $fish = SeasonalFish::query()->findOrFail($id);
        $arrival = $this->seasonalFish->createArrival($fish, $request->validated());

        return response()->json([
            'success' => true,
            'message' => 'Arrival recorded successfully.',
            'arrival' => SeasonalFishFormatter::formatArrival($arrival),
            'fish' => SeasonalFishFormatter::formatDetail($this->seasonalFish->detail($fish->fresh() ?? $fish)),
        ], 201);
    }

    public function updateArrival(UpdateSeasonalFishArrivalRequest $request, int $arrival): JsonResponse
    {
        $record = SeasonalFishArrival::query()->findOrFail($arrival);
        $record = $this->seasonalFish->updateArrival($record, $request->validated());
        $fish = $record->seasonalFish()->firstOrFail();

        return response()->json([
            'success' => true,
            'message' => 'Arrival updated successfully.',
            'arrival' => SeasonalFishFormatter::formatArrival($record),
            'fish' => SeasonalFishFormatter::formatDetail($this->seasonalFish->detail($fish)),
        ]);
    }

    public function destroyArrival(int $arrival): JsonResponse
    {
        $record = SeasonalFishArrival::query()->findOrFail($arrival);
        $fish = $record->seasonalFish()->firstOrFail();
        $this->seasonalFish->deleteArrival($record);

        return response()->json([
            'success' => true,
            'message' => 'Arrival deleted successfully.',
            'fish' => SeasonalFishFormatter::formatDetail($this->seasonalFish->detail($fish)),
        ]);
    }
}
