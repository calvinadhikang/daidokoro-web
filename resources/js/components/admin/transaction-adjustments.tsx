import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import {
    destroyAdjustment,
    storeAdjustment,
    updateAdjustment,
} from '@/actions/App/Http/Controllers/TransactionController';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import { inputClassName, labelClassName } from '@/components/admin/menu-form';
import { formatPrice } from '@/components/menu/order-item-groups';
import type {
    TransactionAdjustment,
    TransactionAdjustmentType,
} from '@/types/transaction';

type AdjustmentForm = {
    type: TransactionAdjustmentType;
    description: string;
    amount: string;
};

function digitsOnly(value: string): string {
    return value.replace(/\D/g, '');
}

export function TransactionAdjustmentsCard({
    transactionId,
    adjustments,
    isPaid,
}: {
    transactionId: number;
    adjustments: TransactionAdjustment[];
    isPaid: boolean;
}) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<TransactionAdjustment | null>(null);
    const [pendingDelete, setPendingDelete] =
        useState<TransactionAdjustment | null>(null);
    const [deleteLoading, setDeleteLoading] = useState(false);

    const form = useForm<AdjustmentForm>({
        type: 'charge',
        description: '',
        amount: '',
    });

    if (isPaid && adjustments.length === 0) {
        return null;
    }

    function openCreate(type: TransactionAdjustmentType) {
        setEditing(null);
        form.clearErrors();
        form.setData({ type, description: '', amount: '' });
        setFormOpen(true);
    }

    function openEdit(adjustment: TransactionAdjustment) {
        form.clearErrors();
        form.setData({
            type: adjustment.type,
            description: adjustment.description,
            amount: String(adjustment.amount),
        });
        setEditing(adjustment);
        setFormOpen(true);
    }

    function closeForm() {
        setFormOpen(false);
        setEditing(null);
        form.clearErrors();
        form.setData({ type: 'charge', description: '', amount: '' });
    }

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();

        form.transform((data) => ({
            ...(editing ? {} : { type: data.type }),
            description: data.description.trim(),
            amount: Number(data.amount),
        }));

        const options = {
            preserveScroll: true,
            onSuccess: () => closeForm(),
        };

        if (editing) {
            form.patch(
                updateAdjustment.url({
                    transaction: transactionId,
                    adjustment: editing.id,
                }),
                options,
            );

            return;
        }

        form.post(storeAdjustment.url(transactionId), options);
    }

    function handleConfirmDelete() {
        if (pendingDelete === null) {
            return;
        }

        setDeleteLoading(true);
        router.delete(
            destroyAdjustment.url({
                transaction: transactionId,
                adjustment: pendingDelete.id,
            }),
            {
                preserveScroll: true,
                onFinish: () => {
                    setDeleteLoading(false);
                    setPendingDelete(null);
                    if (editing?.id === pendingDelete.id) {
                        closeForm();
                    }
                },
            },
        );
    }

    const formTitle = editing
        ? editing.type === 'discount'
            ? 'Edit discount'
            : 'Edit charge'
        : form.data.type === 'discount'
          ? 'Add discount'
          : 'Add charge';
    const transactionError = (
        form.errors as AdjustmentForm & { transaction?: string }
    ).transaction;

    return (
        <section className="mb-6">
            <ConfirmDialog
                open={pendingDelete !== null}
                title={
                    pendingDelete?.type === 'discount'
                        ? 'Remove discount?'
                        : 'Remove charge?'
                }
                description={
                    pendingDelete
                        ? `Remove “${pendingDelete.description}” from this bill? The total updates immediately.`
                        : ''
                }
                confirmLabel="Remove"
                variant="danger"
                loading={deleteLoading}
                onConfirm={handleConfirmDelete}
                onCancel={() => setPendingDelete(null)}
            />

            <h2 className="mb-3 text-base font-semibold">
                Charges & discounts
            </h2>

            {!isPaid && (
                <div className="mb-3 grid grid-cols-2 gap-2">
                    <button
                        type="button"
                        onClick={() => openCreate('charge')}
                        className="rounded-md border border-[#e3e3e0] bg-white px-3 py-2.5 text-sm font-medium dark:border-[#3E3E3A] dark:bg-[#161615]"
                    >
                        Add charge
                    </button>
                    <button
                        type="button"
                        onClick={() => openCreate('discount')}
                        className="rounded-md border border-[#e3e3e0] bg-white px-3 py-2.5 text-sm font-medium dark:border-[#3E3E3A] dark:bg-[#161615]"
                    >
                        Add discount
                    </button>
                </div>
            )}

            <div className="rounded-lg border border-[#e3e3e0] bg-white dark:border-[#3E3E3A] dark:bg-[#161615]">
                {adjustments.length === 0 ? (
                    <p className="px-4 py-4 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                        No charges or discounts yet.
                    </p>
                ) : (
                    <ul>
                        {adjustments.map((adjustment) => {
                            const isDiscount = adjustment.type === 'discount';

                            return (
                                <li
                                    key={adjustment.id}
                                    className="flex items-start justify-between gap-3 border-b border-[#e3e3e0] px-4 py-3 last:border-b-0 dark:border-[#3E3E3A]"
                                >
                                    <div className="min-w-0">
                                        <p className="text-xs font-medium tracking-wide text-[#706f6c] uppercase dark:text-[#A1A09A]">
                                            {isDiscount ? 'Discount' : 'Charge'}
                                        </p>
                                        <p className="mt-0.5 font-medium">
                                            {adjustment.description}
                                        </p>
                                        <p
                                            className={`mt-1 text-sm tabular-nums ${isDiscount ? 'text-[#b42318]' : ''}`}
                                        >
                                            {isDiscount ? '−' : '+'}
                                            {formatPrice(adjustment.amount)}
                                        </p>
                                    </div>
                                    {!isPaid && (
                                        <div className="flex shrink-0 gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    openEdit(adjustment)
                                                }
                                                className="rounded-md border border-[#e3e3e0] px-3 py-1.5 text-sm font-medium dark:border-[#3E3E3A]"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setPendingDelete(adjustment)
                                                }
                                                className="rounded-md border border-[#fda29b] px-3 py-1.5 text-sm font-medium text-[#b42318] dark:border-[#912018]"
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>

            {!isPaid && formOpen && (
                <form
                    onSubmit={handleSubmit}
                    className="mt-3 rounded-lg border border-[#e3e3e0] bg-white p-4 dark:border-[#3E3E3A] dark:bg-[#161615]"
                >
                    <div className="mb-3 flex items-center justify-between gap-3">
                        <h3 className="text-sm font-semibold">{formTitle}</h3>
                        <button
                            type="button"
                            onClick={closeForm}
                            className="text-sm text-[#706f6c] dark:text-[#A1A09A]"
                        >
                            Cancel
                        </button>
                    </div>
                    <label className={labelClassName} htmlFor="adjustment-description">
                        Description
                    </label>
                    <input
                        id="adjustment-description"
                        value={form.data.description}
                        onChange={(event) =>
                            form.setData('description', event.target.value)
                        }
                        maxLength={80}
                        className={inputClassName}
                        placeholder={
                            form.data.type === 'discount'
                                ? 'Member discount'
                                : 'Parking'
                        }
                    />
                    {form.errors.description && (
                        <p className="mt-1 text-xs text-[#b42318]">
                            {form.errors.description}
                        </p>
                    )}
                    <label
                        className={`${labelClassName} mt-3`}
                        htmlFor="adjustment-amount"
                    >
                        Amount
                    </label>
                    <input
                        id="adjustment-amount"
                        inputMode="numeric"
                        value={form.data.amount}
                        onChange={(event) =>
                            form.setData(
                                'amount',
                                digitsOnly(event.target.value),
                            )
                        }
                        className={inputClassName}
                        placeholder="10000"
                    />
                    {form.errors.amount && (
                        <p className="mt-1 text-xs text-[#b42318]">
                            {form.errors.amount}
                        </p>
                    )}
                    {form.errors.amount && (
                        <p className="mt-1 text-xs text-[#b42318]">
                            {form.errors.amount}
                        </p>
                    )}
                    {transactionError && (
                        <p className="mt-1 text-xs text-[#b42318]">
                            {transactionError}
                        </p>
                    )}
                    <button
                        type="submit"
                        disabled={form.processing}
                        className="mt-4 w-full rounded-md border border-[#1b1b18] bg-[#1b1b18] px-4 py-2.5 text-sm font-medium text-white disabled:opacity-50 dark:border-[#EDEDEC] dark:bg-[#EDEDEC] dark:text-[#1b1b18]"
                    >
                        {form.processing ? 'Saving...' : 'Save'}
                    </button>
                </form>
            )}
        </section>
    );
}
