<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property int $seasonal_fish_id
 * @property Carbon $arrived_on
 * @property int|null $quantity
 * @property int|null $weight_grams
 */
class SeasonalFishArrival extends Model
{
    protected $fillable = [
        'seasonal_fish_id',
        'arrived_on',
        'quantity',
        'weight_grams',
    ];

    /**
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'arrived_on' => 'date',
            'quantity' => 'integer',
            'weight_grams' => 'integer',
        ];
    }

    public function seasonalFish(): BelongsTo
    {
        return $this->belongsTo(SeasonalFish::class);
    }
}
