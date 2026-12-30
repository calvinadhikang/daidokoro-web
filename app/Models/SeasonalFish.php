<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class SeasonalFish extends Model
{
    protected $table = 'seasonal_fish';

    protected $fillable = ['name'];

    public function arrivals(): HasMany
    {
        return $this->hasMany(SeasonalFishArrival::class);
    }

    public function latestArrival(): HasOne
    {
        return $this->hasOne(SeasonalFishArrival::class)->ofMany([
            'arrived_on' => 'max',
            'id' => 'max',
        ]);
    }
}
