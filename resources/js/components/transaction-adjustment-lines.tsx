import { formatPrice } from '@/components/menu/order-item-groups';
import type { TransactionAdjustment } from '@/types/transaction';

export function itemsSubtotal(
    groups: { items: { line_total: number }[] }[],
): number {
    return groups.reduce(
        (sum, group) =>
            sum +
            group.items.reduce((itemSum, item) => itemSum + item.line_total, 0),
        0,
    );
}

export function BillAdjustmentBreakdown({
    adjustments,
    subtotal,
}: {
    adjustments: TransactionAdjustment[];
    subtotal: number;
}) {
    if (adjustments.length === 0) {
        return null;
    }

    return (
        <div className="mt-4 space-y-2 border-t border-[#e3e3e0] pt-3 dark:border-[#3E3E3A]">
            <div className="flex items-center justify-between gap-3 text-sm">
                <p className="text-[#706f6c] dark:text-[#A1A09A]">Subtotal</p>
                <p className="tabular-nums">{formatPrice(subtotal)}</p>
            </div>
            {adjustments.map((adjustment) => {
                const isDiscount = adjustment.type === 'discount';

                return (
                    <div
                        key={adjustment.id}
                        className="flex items-start justify-between gap-3 text-sm"
                    >
                        <p className="min-w-0">
                            <span className="text-[#706f6c] dark:text-[#A1A09A]">
                                {isDiscount ? 'Discount' : 'Charge'}
                            </span>
                            <span className="mt-0.5 block font-medium">
                                {adjustment.description}
                            </span>
                        </p>
                        <p
                            className={`shrink-0 tabular-nums ${isDiscount ? 'text-[#b42318]' : ''}`}
                        >
                            {isDiscount ? '−' : '+'}
                            {formatPrice(adjustment.amount)}
                        </p>
                    </div>
                );
            })}
        </div>
    );
}
