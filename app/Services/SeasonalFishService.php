<?php

namespace App\Services;

use App\Models\SeasonalFish;
use App\Models\SeasonalFishArrival;
use Illuminate\Database\Eloquent\Collection;

class SeasonalFishService
{
    /**
     * @return Collection<int, SeasonalFish>
     */
    public function list(): Collection
    {
        return SeasonalFish::query()
            ->with('latestArrival')
            ->withCount('arrivals')
            ->orderBy('name')
            ->orderBy('id')
            ->get();
    }

    public function create(string $name): SeasonalFish
    {
        return SeasonalFish::query()->create([
            'name' => $name,
        ]);
    }

    public function detail(SeasonalFish $fish): SeasonalFish
    {
        return $fish->load(['arrivals' => function ($query): void {
            $query->orderByDesc('arrived_on')->orderByDesc('id');
        }]);
    }

    /**
     * @param  array{arrived_on: string, quantity?: int|null, weight_grams?: int|null}  $data
     */
    public function createArrival(SeasonalFish $fish, array $data): SeasonalFishArrival
    {
        return $fish->arrivals()->create([
            'arrived_on' => $data['arrived_on'],
            'quantity' => $data['quantity'] ?? null,
            'weight_grams' => $data['weight_grams'] ?? null,
        ]);
    }

    /**
     * @param  array{arrived_on: string, quantity?: int|null, weight_grams?: int|null}  $data
     */
    public function updateArrival(SeasonalFishArrival $arrival, array $data): SeasonalFishArrival
    {
        $arrival->update([
            'arrived_on' => $data['arrived_on'],
            'quantity' => $data['quantity'] ?? null,
            'weight_grams' => $data['weight_grams'] ?? null,
        ]);

        return $arrival->fresh() ?? $arrival;
    }

    public function deleteArrival(SeasonalFishArrival $arrival): void
    {
        $arrival->delete();
    }
}
