<?php

namespace Tests\Feature;

use App\Models\MenuModel;
use App\Models\Transaction;
use App\Models\TransactionAdjustment;
use App\Models\TransactionItem;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class TransactionAdjustmentTest extends TestCase
{
    use RefreshDatabase;

    public function test_detail_without_adjustments_keeps_the_item_total(): void
    {
        $menu = MenuModel::query()->create([
            'name' => 'Salmon Roll',
            'price' => 45000,
            'is_available' => true,
        ]);

        $response = $this->postJson('/api/transaction/create', [
            'customer_name' => 'Budi',
            'customer_phone' => '081234567890',
            'service_type' => 'dine_in',
            'items' => [
                [
                    'menu_id' => $menu->id,
                    'quantity' => 2,
                ],
            ],
        ]);

        $response->assertCreated();
        $response->assertJsonPath('transaction.total_amount', '90000');
        $response->assertJsonPath('transaction.subtotal_amount', '90000');
        $response->assertJsonPath('transaction.adjustments', []);
        $response->assertJsonPath('transaction.order_items.0.menu_id', $menu->id);
        $this->assertDatabaseHas('transactions', [
            'customer_name' => 'Budi',
            'total_bill' => 90000,
        ]);
    }

    public function test_charge_and_discount_change_the_bill_and_stay_out_of_order_items(): void
    {
        $transaction = $this->transactionWithItem(80000);

        $charge = $this->postJson("/api/transaction/adjustments/create/{$transaction->id}", [
            'type' => 'charge',
            'description' => '  Parkir  ',
            'amount' => 5000,
        ]);

        $charge->assertOk();
        $charge->assertJsonPath('transaction.subtotal_amount', '80000');
        $charge->assertJsonPath('transaction.total_amount', '85000');
        $charge->assertJsonPath('transaction.adjustments.0.type', 'charge');
        $charge->assertJsonPath('transaction.adjustments.0.description', 'Parkir');
        $charge->assertJsonPath('transaction.adjustments.0.amount', '5000');
        $charge->assertJsonCount(1, 'transaction.order_items');
        $this->assertSame('Salmon Roll', $charge->json('transaction.order_items.0.menu.name'));

        $discount = $this->postJson("/api/transaction/adjustments/create/{$transaction->id}", [
            'type' => 'discount',
            'description' => 'Member',
            'amount' => 10000,
        ]);

        $discount->assertOk();
        $discount->assertJsonPath('transaction.total_amount', '75000');
        $discount->assertJsonCount(2, 'transaction.adjustments');

        $adjustmentId = $discount->json('transaction.adjustments.1.id');

        $updated = $this->postJson("/api/transaction/adjustments/update/{$adjustmentId}", [
            'description' => 'Member gold',
            'amount' => 15000,
        ]);

        $updated->assertOk();
        $updated->assertJsonPath('transaction.total_amount', '70000');
        $updated->assertJsonPath('transaction.adjustments.1.description', 'Member gold');
        $updated->assertJsonPath('transaction.adjustments.1.amount', '15000');

        $chargeId = $charge->json('transaction.adjustments.0.id');

        $deleted = $this->postJson("/api/transaction/adjustments/delete/{$chargeId}");

        $deleted->assertOk();
        $deleted->assertJsonPath('transaction.total_amount', '65000');
        $deleted->assertJsonCount(1, 'transaction.adjustments');
        $deleted->assertJsonPath('transaction.adjustments.0.description', 'Member gold');
        $this->assertDatabaseMissing('transaction_adjustments', ['id' => $chargeId]);
        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'total_bill' => 65000,
        ]);
    }

    public function test_discount_larger_than_the_bill_is_rejected(): void
    {
        $transaction = $this->transactionWithItem(10000);

        $response = $this->postJson("/api/transaction/adjustments/create/{$transaction->id}", [
            'type' => 'discount',
            'description' => 'Too big',
            'amount' => 20000,
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors('amount');
        $this->assertDatabaseCount('transaction_adjustments', 0);
        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'total_bill' => 10000,
        ]);
    }

    public function test_paid_transaction_rejects_create_update_and_delete(): void
    {
        $transaction = $this->transactionWithItem(50000);
        $created = $this->postJson("/api/transaction/adjustments/create/{$transaction->id}", [
            'type' => 'charge',
            'description' => 'Parkir',
            'amount' => 5000,
        ])->assertOk();
        $adjustmentId = $created->json('transaction.adjustments.0.id');

        $transaction->markPaidByCashier();

        $this->postJson("/api/transaction/adjustments/create/{$transaction->id}", [
            'type' => 'discount',
            'description' => 'Member',
            'amount' => 1000,
        ])->assertStatus(422)->assertJsonValidationErrors('transaction');

        $this->postJson("/api/transaction/adjustments/update/{$adjustmentId}", [
            'description' => 'Parkir malam',
            'amount' => 8000,
        ])->assertStatus(422)->assertJsonValidationErrors('transaction');

        $this->postJson("/api/transaction/adjustments/delete/{$adjustmentId}")
            ->assertStatus(422)
            ->assertJsonValidationErrors('transaction');

        $this->assertDatabaseHas('transaction_adjustments', [
            'id' => $adjustmentId,
            'description' => 'Parkir',
            'amount' => 5000,
        ]);
        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'total_bill' => 55000,
            'status' => 'paid',
        ]);
    }

    public function test_removing_an_item_that_would_make_the_discount_too_large_is_rejected(): void
    {
        $transaction = $this->transactionWithItem(50000);
        $item = $transaction->items()->firstOrFail();

        $this->postJson("/api/transaction/adjustments/create/{$transaction->id}", [
            'type' => 'discount',
            'description' => 'Member',
            'amount' => 40000,
        ])->assertOk();

        $this->postJson("/api/transaction/items/delete/{$item->id}")
            ->assertStatus(422)
            ->assertJsonValidationErrors('amount');

        $this->assertDatabaseHas('transaction_items', ['id' => $item->id]);
        $this->assertDatabaseHas('transactions', [
            'id' => $transaction->id,
            'total_bill' => 10000,
        ]);
    }

    public function test_sales_report_includes_adjustments_and_menu_report_does_not(): void
    {
        $transaction = $this->transactionWithItem(80000);

        $this->postJson("/api/transaction/adjustments/create/{$transaction->id}", [
            'type' => 'charge',
            'description' => 'Parkir',
            'amount' => 10000,
        ])->assertOk();

        $transaction->refresh()->markPaidByCashier();

        $this->getJson('/api/report/sales')
            ->assertOk()
            ->assertJsonPath('summary.revenue', 90000);

        $this->getJson('/api/report/menus')
            ->assertOk()
            ->assertJsonPath('summary.revenue', 80000)
            ->assertJsonPath('items.0.revenue', 80000);
    }

    public function test_admin_can_edit_and_delete_adjustments_until_the_transaction_is_paid(): void
    {
        $this->actingAsAdmin();
        $transaction = $this->transactionWithItem(40000);

        $this->post(route('admin.transaction.adjustments.store', $transaction), [
            'type' => 'charge',
            'description' => 'Ongkir',
            'amount' => 7000,
        ])->assertRedirect(route('admin.transaction.show', $transaction));

        $adjustment = TransactionAdjustment::query()->firstOrFail();
        $this->assertSame(47000, $transaction->fresh()->total_bill);

        $this->patch(route('admin.transaction.adjustments.update', [$transaction, $adjustment]), [
            'description' => 'Ongkir luar',
            'amount' => 9000,
        ])->assertRedirect(route('admin.transaction.show', $transaction));

        $this->assertDatabaseHas('transaction_adjustments', [
            'id' => $adjustment->id,
            'description' => 'Ongkir luar',
            'amount' => 9000,
        ]);
        $this->assertSame(49000, $transaction->fresh()->total_bill);

        $transaction->markPaidByCashier();

        $this->patch(route('admin.transaction.adjustments.update', [$transaction, $adjustment]), [
            'description' => 'Changed',
            'amount' => 1000,
        ])->assertSessionHasErrors('transaction');

        $this->delete(route('admin.transaction.adjustments.destroy', [$transaction, $adjustment]))
            ->assertSessionHasErrors('transaction');

        $this->post(route('admin.transaction.adjustments.store', $transaction), [
            'type' => 'discount',
            'description' => 'Member',
            'amount' => 1000,
        ])->assertSessionHasErrors('transaction');

        $this->assertDatabaseHas('transaction_adjustments', [
            'id' => $adjustment->id,
            'description' => 'Ongkir luar',
            'amount' => 9000,
        ]);
        $this->assertSame(1, TransactionAdjustment::query()->count());
    }

    private function transactionWithItem(int $lineTotal): Transaction
    {
        $menu = MenuModel::query()->create([
            'name' => 'Salmon Roll',
            'price' => $lineTotal,
            'is_available' => true,
        ]);

        $transaction = Transaction::query()->create([
            'customer_name' => 'Alex Tan',
            'customer_phone' => '6281111111111',
            'service_type' => 'dine_in',
            'status' => 'in_progress',
            'total_bill' => $lineTotal,
        ]);

        TransactionItem::query()->create([
            'transaction_id' => $transaction->id,
            'menu_id' => $menu->id,
            'menu_name' => $menu->name,
            'quantity' => 1,
            'unit_price' => $lineTotal,
            'line_total' => $lineTotal,
        ]);

        return $transaction;
    }
}
