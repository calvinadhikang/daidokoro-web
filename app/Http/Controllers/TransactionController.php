<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreTransactionItemRequest;
use App\Http\Requests\StoreTransactionRequest;
use App\Http\Requests\UpdateTransactionItemRequest;
use App\Http\Requests\UpdateTransactionRequest;
use App\Models\MenuModel;
use App\Models\Transaction;
use App\Models\TransactionItem;
use App\Services\StoreHoursService;
use App\Services\TransactionOrderService;
use App\Support\TransactionItemGrouper;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Inertia\Inertia;
use Inertia\Response;

class TransactionController extends Controller
{
    public function __construct(
        private TransactionOrderService $orderService,
        private StoreHoursService $storeHours,
    ) {}

    public function index(Request $request): Response
    {
        $today = $this->storeHours->today();
        $date = $this->resolveFilterDate($request->query('date'), $today);

        $transactions = Transaction::query()
            ->with(['salesChannel', 'meja'])
            ->whereDate('business_date', $date)
            ->orderByDesc('created_at')
            ->get();

        return Inertia::render('admin/transaction/index', [
            'transactions' => $transactions,
            'filters' => [
                'date' => $date,
                'today' => $today,
            ],
        ]);
    }

    public function history(Request $request): Response
    {
        $validated = $request->validate([
            'from' => ['nullable', 'date'],
            'to' => ['nullable', 'date', 'after_or_equal:from'],
        ]);

        $from = $validated['from'] ?? now()->startOfMonth()->toDateString();
        $to = $validated['to'] ?? now()->toDateString();

        $transactions = Transaction::query()
            ->with(['salesChannel', 'meja'])
            ->whereDate('created_at', '>=', $from)
            ->whereDate('created_at', '<=', $to)
            ->orderByDesc('created_at')
            ->get();

        $earnings = (int) Transaction::query()
            ->where('status', 'paid')
            ->whereDate('created_at', '>=', $from)
            ->whereDate('created_at', '<=', $to)
            ->sum('total_bill');

        $paidCount = $transactions->where('status', 'paid')->count();

        return Inertia::render('admin/transaction/history', [
            'transactions' => $transactions,
            'filters' => [
                'from' => $from,
                'to' => $to,
            ],
            'summary' => [
                'earnings' => $earnings,
                'paid_count' => $paidCount,
                'total_count' => $transactions->count(),
            ],
        ]);
    }

    public function create(): Response
    {
        $menus = MenuModel::query()
            ->where('is_available', true)
            ->with(['addonGroups.options'])
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/transaction/create', [
            'menus' => $menus,
        ]);
    }

    public function store(StoreTransactionRequest $request): RedirectResponse
    {
        $transaction = $this->orderService->createAdminTransaction($request->validated());

        return redirect()
            ->route('admin.transaction.show', $transaction)
            ->with('success', 'Transaction created successfully.');
    }

    public function show(Transaction $transaction): Response
    {
        $transaction->load(['items', 'salesChannel', 'meja']);

        $itemMenuIds = $transaction->items->pluck('menu_id');

        $menus = MenuModel::query()
            ->with(['addonGroups.options'])
            ->where(function ($query) use ($itemMenuIds) {
                $query->where('is_available', true);

                if ($itemMenuIds->isNotEmpty()) {
                    $query->orWhereIn('id', $itemMenuIds);
                }
            })
            ->orderBy('name')
            ->get();

        return Inertia::render('admin/transaction/show', [
            'transaction' => $transaction,
            'itemGroups' => TransactionItemGrouper::groupByOrderedAt($transaction->items),
            'menus' => $menus,
        ]);
    }

    public function storeItem(StoreTransactionItemRequest $request, Transaction $transaction): RedirectResponse
    {
        $validated = $request->validated();

        $this->orderService->addMenuItem(
            $transaction,
            $validated['menu_id'],
            (int) ($validated['quantity'] ?? 1),
            $validated['addon_option_ids'] ?? [],
            $validated['note'] ?? null,
            isset($validated['weight_grams']) ? (int) $validated['weight_grams'] : null,
        );

        return redirect()
            ->route('admin.transaction.show', $transaction)
            ->with('success', 'Item added to transaction.');
    }

    public function update(UpdateTransactionRequest $request, Transaction $transaction): RedirectResponse
    {
        $this->orderService->updateHeader($transaction, $request->validated());

        return redirect()
            ->route('admin.transaction.show', $transaction)
            ->with('success', 'Transaction updated successfully.');
    }

    public function updateItem(
        UpdateTransactionItemRequest $request,
        Transaction $transaction,
        TransactionItem $item,
    ): RedirectResponse {
        if ($item->transaction_id !== $transaction->id) {
            abort(404);
        }

        $validated = $request->validated();

        $this->orderService->updateMenuItem(
            $item,
            (int) ($validated['quantity'] ?? $item->quantity ?? 1),
            $validated['addon_option_ids'] ?? [],
            $validated['note'] ?? null,
            isset($validated['weight_grams']) ? (int) $validated['weight_grams'] : $item->weight_grams,
        );

        return redirect()
            ->route('admin.transaction.show', $transaction)
            ->with('success', 'Item updated successfully.');
    }

    public function destroyItem(Transaction $transaction, TransactionItem $item): RedirectResponse
    {
        if ($item->transaction_id !== $transaction->id) {
            abort(404);
        }

        $this->orderService->deleteMenuItem($item);

        return redirect()
            ->route('admin.transaction.show', $transaction)
            ->with('success', 'Item removed from transaction.');
    }

    public function updateStatus(Transaction $transaction): RedirectResponse
    {
        if ($transaction->isPaid()) {
            return redirect()
                ->route('admin.transaction.show', $transaction)
                ->with('success', 'Transaction is already paid.');
        }

        $transaction->markPaidByCashier();

        return redirect()
            ->route('admin.transaction.show', $transaction)
            ->with('success', 'Transaction marked as paid.');
    }

    public function destroy(Request $request, Transaction $transaction): RedirectResponse
    {
        if ($transaction->isPaid() && trim((string) $request->input('confirmation')) !== 'delete paid transaction') {
            return redirect()
                ->route('admin.transaction.show', $transaction)
                ->withErrors([
                    'confirmation' => 'Type delete paid transaction to confirm.',
                ]);
        }

        $transaction->delete();

        return redirect()
            ->route('admin.transaction.index')
            ->with('success', 'Transaction deleted successfully.');
    }

    private function resolveFilterDate(mixed $requested, string $today): string
    {
        if (! is_string($requested) || preg_match('/^\d{4}-\d{2}-\d{2}$/', $requested) !== 1) {
            return $today;
        }

        try {
            $parsed = Carbon::createFromFormat('!Y-m-d', $requested, StoreHoursService::TIMEZONE);
        } catch (\Throwable) {
            return $today;
        }

        if (! $parsed instanceof Carbon || $parsed->format('Y-m-d') !== $requested) {
            return $today;
        }

        return $requested;
    }
}
