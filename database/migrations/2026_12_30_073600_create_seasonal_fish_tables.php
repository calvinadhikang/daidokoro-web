<?php

use App\Support\SeasonalFishCatalog;
use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('seasonal_fish', function (Blueprint $table) {
            $table->id();
            $table->string('name')->unique();
            $table->timestamps();
        });

        Schema::create('seasonal_fish_arrivals', function (Blueprint $table) {
            $table->id();
            $table->foreignId('seasonal_fish_id')->constrained('seasonal_fish')->cascadeOnDelete();
            $table->date('arrived_on');
            $table->unsignedInteger('quantity')->nullable();
            $table->unsignedInteger('weight_grams')->nullable();
            $table->timestamps();
        });

        $now = now();

        DB::table('seasonal_fish')->insert(
            collect(SeasonalFishCatalog::defaultNames())
                ->map(fn (string $name) => [
                    'name' => $name,
                    'created_at' => $now,
                    'updated_at' => $now,
                ])
                ->all()
        );
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('seasonal_fish_arrivals');
        Schema::dropIfExists('seasonal_fish');
    }
};
