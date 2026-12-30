<?php

namespace Tests\Feature;

use App\Models\Customer;
use App\Models\OmakaseCustomer;
use App\Models\OmakaseSession;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OmakaseApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_create_without_a_source_starts_empty(): void
    {
        $response = $this->postJson('/api/omakase/session/create', [
            'name' => 'Kaiseki Evening',
            'date' => '2026-10-17',
        ]);

        $response->assertOk();
        $response->assertJsonPath('name', 'Kaiseki Evening');

        $session = OmakaseSession::query()->firstOrFail();
        $this->assertSame(0, $session->omakaseMenus()->count());
    }

    public function test_create_can_copy_menus_from_another_session(): void
    {
        $source = $this->makeSession('Summer', '2026-07-10', ['OTORO', 'AKAMI']);

        $response = $this->postJson('/api/omakase/session/create', [
            'name' => 'Tonight',
            'date' => '2026-10-17',
            'source_session_id' => $source->id,
        ]);

        $response->assertOk();
        $session = OmakaseSession::query()->where('name', 'Tonight')->firstOrFail();
        $this->assertSame(
            ['OTORO', 'AKAMI'],
            $session->omakaseMenus()->orderBy('id')->pluck('name')->all(),
        );
        $this->assertSame(
            ['OTORO', 'AKAMI'],
            $source->omakaseMenus()->orderBy('id')->pluck('name')->all(),
        );
    }

    public function test_import_copies_new_names_and_skips_existing_ones(): void
    {
        $source = $this->makeSession('Summer', '2026-07-10', ['A', 'b', 'C']);
        $target = $this->makeSession('Tonight', '2026-10-17', ['B']);

        $response = $this->postJson("/api/omakase/session/import/{$target->id}", [
            'source_session_id' => $source->id,
        ]);

        $response->assertOk();
        $response->assertJsonPath('copied', 2);
        $this->assertSame(
            ['B', 'A', 'C'],
            $target->omakaseMenus()->orderBy('id')->pluck('name')->all(),
        );
    }

    public function test_import_rejects_the_current_session(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17', ['OTORO']);

        $this->postJson("/api/omakase/session/import/{$session->id}", [
            'source_session_id' => $session->id,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['source_session_id']);

        $this->assertSame(['OTORO'], $session->omakaseMenus()->pluck('name')->all());
    }

    public function test_session_detail_lists_guests(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');
        $customer = Customer::query()->create([
            'name' => 'Alex Tan',
            'phone' => '081234567890',
        ]);
        $session->omakaseCustomers()->create(['customer_id' => $customer->id]);

        $this->getJson("/api/omakase/session/{$session->id}")
            ->assertOk()
            ->assertJsonPath('omakase_customers.0.name', 'Alex Tan')
            ->assertJsonPath('omakase_customers.0.phone', '6281234567890')
            ->assertJsonPath('omakase_customers.0.customer_id', $customer->id);
    }

    public function test_adding_a_new_phone_creates_a_customer_and_seats_them(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');

        $response = $this->postJson('/api/omakase/customer/create', [
            'omakase_session_id' => $session->id,
            'name' => '  Sari  ',
            'phone' => '081298765432',
            'phone_country' => 'ID',
        ]);

        $response->assertOk();
        $response->assertJsonPath('name', 'Sari');
        $response->assertJsonPath('phone', '6281298765432');
        $response->assertJsonPath('reused', false);

        $this->assertDatabaseCount('customers', 1);
        $this->assertDatabaseHas('omakase_customer', [
            'omakase_session_id' => $session->id,
            'customer_id' => Customer::query()->firstOrFail()->id,
        ]);
    }

    public function test_adding_a_known_phone_reuses_the_registered_customer(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');
        $customer = Customer::query()->create([
            'name' => 'Alex Tan',
            'phone' => '6281234567890',
        ]);

        $response = $this->postJson('/api/omakase/customer/create', [
            'omakase_session_id' => $session->id,
            'name' => 'Different Name',
            'phone' => '081234567890',
            'phone_country' => 'ID',
        ]);

        $response->assertOk();
        $response->assertJsonPath('reused', true);
        $response->assertJsonPath('name', 'Alex Tan');
        $response->assertJsonPath('customer_id', $customer->id);

        $this->assertDatabaseCount('customers', 1);
        $this->assertSame('Alex Tan', $customer->fresh()->name);
    }

    public function test_the_same_customer_cannot_be_added_twice(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');

        $this->postJson('/api/omakase/customer/create', [
            'omakase_session_id' => $session->id,
            'name' => 'Sari',
            'phone' => '081298765432',
            'phone_country' => 'ID',
        ])->assertOk();

        $this->postJson('/api/omakase/customer/create', [
            'omakase_session_id' => $session->id,
            'name' => 'Sari',
            'phone' => '6281298765432',
            'phone_country' => 'ID',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['phone']);

        $this->assertSame(1, $session->omakaseCustomers()->count());
    }

    public function test_updating_the_same_phone_renames_the_customer(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');
        $customer = Customer::query()->create([
            'name' => 'Sari',
            'phone' => '081298765432',
        ]);
        $guest = $session->omakaseCustomers()->create(['customer_id' => $customer->id]);

        $this->postJson("/api/omakase/customer/update/{$guest->id}", [
            'name' => 'Sari Wijaya',
            'phone' => '081298765432',
            'phone_country' => 'ID',
        ])->assertOk()
            ->assertJsonPath('name', 'Sari Wijaya')
            ->assertJsonPath('reused', false);

        $this->assertSame('Sari Wijaya', $customer->fresh()->name);
        $this->assertSame('6281298765432', $customer->fresh()->phone);
    }

    public function test_updating_to_another_registered_phone_moves_the_seat(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');
        $original = Customer::query()->create([
            'name' => 'Sari',
            'phone' => '081298765432',
        ]);
        $other = Customer::query()->create([
            'name' => 'Alex Tan',
            'phone' => '081234567890',
        ]);
        $guest = $session->omakaseCustomers()->create(['customer_id' => $original->id]);

        $this->postJson("/api/omakase/customer/update/{$guest->id}", [
            'name' => 'Typed Name',
            'phone' => '081234567890',
            'phone_country' => 'ID',
        ])->assertOk()
            ->assertJsonPath('reused', true)
            ->assertJsonPath('customer_id', $other->id)
            ->assertJsonPath('name', 'Alex Tan');

        $this->assertSame($other->id, $guest->fresh()->customer_id);
        $this->assertSame('Sari', $original->fresh()->name);
        $this->assertSame('6281298765432', $original->fresh()->phone);
        $this->assertSame('Alex Tan', $other->fresh()->name);
    }

    public function test_updating_to_a_new_phone_creates_a_customer_and_leaves_the_old_one(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');
        $original = Customer::query()->create([
            'name' => 'Sari',
            'phone' => '081298765432',
        ]);
        $guest = $session->omakaseCustomers()->create(['customer_id' => $original->id]);

        $this->postJson("/api/omakase/customer/update/{$guest->id}", [
            'name' => 'Budi',
            'phone' => '081211112222',
            'phone_country' => 'ID',
        ])->assertOk()
            ->assertJsonPath('name', 'Budi')
            ->assertJsonPath('phone', '6281211112222')
            ->assertJsonPath('reused', false);

        $this->assertSame('Sari', $original->fresh()->name);
        $this->assertSame('6281298765432', $original->fresh()->phone);
        $this->assertDatabaseCount('customers', 2);
        $this->assertNotSame($original->id, $guest->fresh()->customer_id);
    }

    public function test_deleting_a_guest_keeps_the_customer(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');
        $customer = Customer::query()->create([
            'name' => 'Sari',
            'phone' => '081298765432',
        ]);
        $guest = $session->omakaseCustomers()->create(['customer_id' => $customer->id]);

        $this->postJson("/api/omakase/customer/delete/{$guest->id}")
            ->assertOk();

        $this->assertDatabaseMissing('omakase_customer', ['id' => $guest->id]);
        $this->assertDatabaseHas('customers', ['id' => $customer->id]);
    }

    public function test_guest_phone_must_be_valid(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');

        $this->postJson('/api/omakase/customer/create', [
            'omakase_session_id' => $session->id,
            'name' => 'Sari',
            'phone' => '123',
            'phone_country' => 'ID',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['phone']);

        $this->assertDatabaseCount('customers', 0);
        $this->assertSame(0, OmakaseCustomer::query()->count());
    }

    public function test_deleting_a_session_removes_its_guests(): void
    {
        $session = $this->makeSession('Tonight', '2026-10-17');
        $customer = Customer::query()->create([
            'name' => 'Sari',
            'phone' => '081298765432',
        ]);
        $session->omakaseCustomers()->create(['customer_id' => $customer->id]);

        $this->postJson("/api/omakase/session/delete/{$session->id}")->assertOk();

        $this->assertDatabaseMissing('omakase_customer', ['omakase_session_id' => $session->id]);
        $this->assertDatabaseHas('customers', ['id' => $customer->id]);
    }

    /**
     * @param  list<string>  $menus
     */
    private function makeSession(string $name, string $date, array $menus = []): OmakaseSession
    {
        $session = OmakaseSession::query()->create([
            'name' => $name,
            'date' => $date,
        ]);

        foreach ($menus as $menu) {
            $session->omakaseMenus()->create(['name' => $menu]);
        }

        return $session;
    }
}
