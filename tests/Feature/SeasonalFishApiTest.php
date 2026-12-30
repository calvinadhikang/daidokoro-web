<?php

namespace Tests\Feature;

use App\Models\SeasonalFish;
use App\Models\SeasonalFishArrival;
use App\Support\SeasonalFishCatalog;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class SeasonalFishApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_index_returns_the_default_catalog(): void
    {
        $response = $this->getJson('/api/seasonal-fish');

        $response->assertOk();
        $response->assertJsonCount(count(SeasonalFishCatalog::defaultNames()));
        $response->assertJsonFragment(['name' => 'Alfonsino Kinmedai']);
        $response->assertJsonFragment(['name' => 'Red Seabream (Madai)']);
        $response->assertJsonFragment(['name' => 'Nodoguro (Akamutsu)']);
        $this->assertSame(
            SeasonalFishCatalog::defaultNames(),
            SeasonalFish::query()->orderBy('id')->pluck('name')->all(),
        );
    }

    public function test_can_create_a_new_fish_name(): void
    {
        $response = $this->postJson('/api/seasonal-fish/create', [
            'name' => '  Mirror Dory  ',
        ]);

        $response->assertCreated();
        $response->assertJsonPath('fish.name', 'Mirror Dory');
        $this->assertTrue(SeasonalFish::query()->where('name', 'Mirror Dory')->exists());
    }

    public function test_can_record_quantity_only(): void
    {
        $fish = $this->fishNamed('Alfonsino Kinmedai');

        $response = $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-30',
            'quantity' => 3,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('arrival.quantity', 3);
        $response->assertJsonPath('arrival.weight_grams', null);
        $response->assertJsonPath('arrival.arrived_on', '2026-12-30');
    }

    public function test_can_record_weight_only(): void
    {
        $fish = $this->fishNamed('Red Seabream (Madai)');

        $response = $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-29',
            'weight_grams' => 2500,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('arrival.quantity', null);
        $response->assertJsonPath('arrival.weight_grams', 2500);
    }

    public function test_can_record_quantity_and_weight(): void
    {
        $fish = $this->fishNamed('Nodoguro (Akamutsu)');

        $response = $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-28',
            'quantity' => 2,
            'weight_grams' => 1800,
        ]);

        $response->assertCreated();
        $response->assertJsonPath('arrival.quantity', 2);
        $response->assertJsonPath('arrival.weight_grams', 1800);
    }

    public function test_rejects_arrival_without_quantity_or_weight(): void
    {
        $fish = $this->fishNamed('Hamachi');

        $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-30',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['quantity']);

        $this->assertSame(0, SeasonalFishArrival::query()->count());
    }

    public function test_allows_multiple_arrivals_on_the_same_day(): void
    {
        $fish = $this->fishNamed('Grouper (Hata/Kerapu)');

        $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-30',
            'quantity' => 1,
        ])->assertCreated();

        $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-30',
            'weight_grams' => 1200,
        ])->assertCreated();

        $detail = $this->getJson("/api/seasonal-fish/detail/{$fish->id}");
        $detail->assertOk();
        $detail->assertJsonCount(2, 'arrivals');
    }

    public function test_can_update_and_delete_an_arrival(): void
    {
        $fish = $this->fishNamed('Sayori');

        $create = $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-27',
            'quantity' => 4,
        ]);
        $arrivalId = $create->json('arrival.id');

        $update = $this->postJson("/api/seasonal-fish/arrivals/update/{$arrivalId}", [
            'arrived_on' => '2026-12-28',
            'weight_grams' => 900,
        ]);

        $update->assertOk();
        $update->assertJsonPath('arrival.arrived_on', '2026-12-28');
        $update->assertJsonPath('arrival.quantity', null);
        $update->assertJsonPath('arrival.weight_grams', 900);

        $this->postJson("/api/seasonal-fish/arrivals/delete/{$arrivalId}")
            ->assertOk()
            ->assertJsonCount(0, 'fish.arrivals');

        $this->assertSame(0, SeasonalFishArrival::query()->count());
    }

    public function test_index_includes_the_latest_arrival(): void
    {
        $fish = $this->fishNamed('Oilfish (Gindara/Baramutsu)');

        $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-20',
            'quantity' => 1,
        ])->assertCreated();

        $this->postJson("/api/seasonal-fish/arrivals/create/{$fish->id}", [
            'arrived_on' => '2026-12-30',
            'quantity' => 5,
            'weight_grams' => 3000,
        ])->assertCreated();

        $response = $this->getJson('/api/seasonal-fish');
        $item = collect($response->json())->firstWhere('id', $fish->id);

        $this->assertSame(2, $item['arrivals_count']);
        $this->assertSame('2026-12-30', $item['last_arrival']['arrived_on']);
        $this->assertSame(5, $item['last_arrival']['quantity']);
        $this->assertSame(3000, $item['last_arrival']['weight_grams']);
    }

    private function fishNamed(string $name): SeasonalFish
    {
        return SeasonalFish::query()->where('name', $name)->firstOrFail();
    }
}
