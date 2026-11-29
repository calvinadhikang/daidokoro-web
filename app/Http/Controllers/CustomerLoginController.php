<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreCustomerLoginRequest;
use App\Models\Customer;
use App\Models\Meja;
use App\Services\CustomerTransactionService;
use App\Support\CustomerFormatter;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class CustomerLoginController extends Controller
{
    public function __construct(private CustomerTransactionService $transactions) {}

    public function create(): Response
    {
        $queryTable = request()->query('table');
        if (is_string($queryTable) && $queryTable !== '') {
            session([
                'table_code' => $queryTable,
                'service_type' => request()->query('service_type') ?? session('service_type') ?? 'dine_in',
            ]);
        }

        $customerId = session('customer_id');
        $customer = $customerId !== null
            ? Customer::query()->find($customerId)
            : null;

        $activeTransaction = $customer !== null
            ? $this->transactions->findActiveByPhone($customer->phone)
            : null;

        $tableCode = session('table_code');
        $tableCode = is_string($tableCode) && $tableCode !== '' ? $tableCode : null;
        $tableName = $tableCode === null
            ? null
            : (Meja::query()->where('code', $tableCode)->value('name') ?? $tableCode);

        return Inertia::render('customer/login', [
            'serviceType' => request()->query('service_type') ?? session('service_type'),
            'tableCode' => $tableCode,
            'tableName' => $tableName,
            'customer' => $customer === null ? null : CustomerFormatter::format($customer),
            'hasActiveOrder' => $activeTransaction !== null,
            'redirectTo' => $this->safeOrderRedirect(request()->query('redirect')),
        ]);
    }

    public function store(StoreCustomerLoginRequest $request): RedirectResponse
    {
        $validated = $request->validated();

        $customer = Customer::query()->updateOrCreate(
            ['phone' => $validated['phone']],
            ['name' => $validated['name']],
        );

        $tableCode = session('table_code');
        $queryTable = request()->query('table');
        if (is_string($queryTable) && $queryTable !== '') {
            $tableCode = $queryTable;
        }

        session([
            'customer_id' => $customer->id,
            'service_type' => $validated['service_type'] ?? session('service_type'),
            'table_code' => $tableCode,
        ]);

        $activeTransaction = $this->transactions->syncSessionTransaction(
            $customer,
            $validated['service_type'] ?? null,
        );

        $message = $activeTransaction !== null
            ? 'Welcome back, '.$customer->name.'! Your order is ready to continue.'
            : 'Welcome, '.$customer->name.'!';

        return redirect()
            ->to($this->safeOrderRedirect($request->input('redirect')) ?? route('customer.menu.index'))
            ->with('success', $message);
    }

    private function safeOrderRedirect(mixed $redirect): ?string
    {
        if (! is_string($redirect) || ! preg_match('#\A/customer/menu/\d+\z#', $redirect)) {
            return null;
        }

        return $redirect;
    }

    public function destroy(): RedirectResponse
    {
        session()->forget([
            'customer_id',
            'service_type',
            'table_code',
            'customer_cart',
            'transaction_id',
        ]);

        return redirect()->route('home');
    }
}
