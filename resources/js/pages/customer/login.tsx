import { Head, Link, useForm } from '@inertiajs/react';

import { BrandLogo } from '@/components/brand-logo';
import { PhoneInput } from '@/components/phone-input';
import { DEFAULT_PHONE_REGION } from '@/lib/phone-countries';
import {
    inputClassName,
    labelClassName,
} from '@/components/admin/menu-form';
import type { Customer, CustomerLoginForm } from '@/types/customer';
import { serviceTypeLabel } from '@/types/transaction';

type Props = {
    serviceType: 'dine_in' | 'takeaway' | null;
    tableCode: string | null;
    tableName: string | null;
    customer: Customer | null;
    hasActiveOrder: boolean;
    redirectTo: string | null;
};

function FieldError({ message }: { message?: string }) {
    if (!message) {
        return null;
    }

    return <p className="mt-1 text-xs text-[#b42318]">{message}</p>;
}

export default function CustomerLogin({
    serviceType,
    tableCode,
    tableName,
    customer,
    hasActiveOrder,
    redirectTo,
}: Props) {
    const tableLabel = tableName ?? tableCode;
    const form = useForm<CustomerLoginForm & { redirect: string }>({
        name: customer?.name ?? '',
        phone: customer?.phone_local ?? customer?.phone_display ?? '',
        phone_country: customer?.phone_country ?? DEFAULT_PHONE_REGION,
        service_type: serviceType ?? '',
        redirect: redirectTo ?? '',
    });

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        form.post('/customer/login');
    }

    const orderLabel =
        serviceType !== null ? serviceTypeLabel(serviceType) : null;

    return (
        <>
            <Head title="Your details" />

            <div className="flex min-h-screen flex-col bg-[#FBF6F1] text-[#1b1b18] dark:bg-[#0a0a0a] dark:text-[#EDEDEC]">
                <main className="mx-auto flex w-full max-w-md flex-1 flex-col px-4 py-8">
                    <header className="mb-8">
                        <BrandLogo className="mb-4 h-20 w-20" />
                        <Link
                            href="/"
                            className="text-sm text-[#706f6c] dark:text-[#A1A09A]"
                        >
                            ← Back
                        </Link>
                        <h1 className="mt-4 text-2xl font-semibold">
                            Your details
                        </h1>
                        <p className="mt-1 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            {hasActiveOrder
                                ? 'Enter your phone number to continue your open order.'
                                : orderLabel !== null
                                  ? `Continue your ${orderLabel.toLowerCase()} order`
                                  : 'Enter your name and phone number to continue'}
                        </p>
                        {tableLabel && (
                            <p className="mt-3 rounded-md border border-[#e3e3e0] bg-white px-3 py-2 text-sm dark:border-[#3E3E3A] dark:bg-[#161615]">
                                Table{' '}
                                <span className="font-semibold">
                                    {tableLabel}
                                </span>
                            </p>
                        )}
                    </header>

                    <form
                        onSubmit={handleSubmit}
                        className="rounded-lg border border-[#e3e3e0] bg-white p-5 dark:border-[#3E3E3A] dark:bg-[#161615]"
                    >
                        <div className="mb-4">
                            <label htmlFor="name" className={labelClassName}>
                                Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                value={form.data.name}
                                onChange={(event) =>
                                    form.setData('name', event.target.value)
                                }
                                className={inputClassName}
                                placeholder="Your name"
                                autoComplete="name"
                                required
                            />
                            <FieldError message={form.errors.name} />
                        </div>

                        <div className="mb-6">
                            <label htmlFor="phone" className={labelClassName}>
                                Phone number
                            </label>
                            <PhoneInput
                                id="phone"
                                country={form.data.phone_country}
                                nationalNumber={form.data.phone}
                                onCountryChange={(region) =>
                                    form.setData('phone_country', region)
                                }
                                onNationalNumberChange={(value) =>
                                    form.setData('phone', value)
                                }
                            />
                            <FieldError message={form.errors.phone} />
                        </div>

                        <button
                            type="submit"
                            disabled={form.processing}
                            className="w-full rounded-md bg-[#C56A3E] px-4 py-3 text-sm font-medium text-white disabled:opacity-50"
                        >
                            {form.processing ? 'Saving...' : 'Continue'}
                        </button>
                    </form>
                </main>
            </div>
        </>
    );
}
