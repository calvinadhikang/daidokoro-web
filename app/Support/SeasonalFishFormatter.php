<?php

namespace App\Support;

use App\Models\SeasonalFish;
use App\Models\SeasonalFishArrival;

class SeasonalFishFormatter
{
    /**
     * @return array<string, mixed>
     */
    public static function formatListItem(SeasonalFish $fish): array
    {
        $latest = $fish->latestArrival;

        return [
            'id' => $fish->id,
            'name' => $fish->name,
            'arrivals_count' => (int) ($fish->arrivals_count ?? $fish->arrivals()->count()),
            'last_arrival' => $latest ? self::formatArrival($latest) : null,
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function formatDetail(SeasonalFish $fish): array
    {
        $fish->loadMissing(['arrivals' => function ($query): void {
            $query->orderByDesc('arrived_on')->orderByDesc('id');
        }]);

        return [
            'id' => $fish->id,
            'name' => $fish->name,
            'arrivals' => $fish->arrivals
                ->map(fn (SeasonalFishArrival $arrival) => self::formatArrival($arrival))
                ->values()
                ->all(),
        ];
    }

    /**
     * @return array<string, mixed>
     */
    public static function formatArrival(SeasonalFishArrival $arrival): array
    {
        return [
            'id' => $arrival->id,
            'seasonal_fish_id' => $arrival->seasonal_fish_id,
            'arrived_on' => $arrival->arrived_on?->toDateString(),
            'quantity' => $arrival->quantity,
            'weight_grams' => $arrival->weight_grams,
        ];
    }
}
