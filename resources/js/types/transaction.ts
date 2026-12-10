export type TransactionStatus = 'in_progress' | 'paid';

export type PaidVia = 'qris' | 'cashier';

export function transactionStatusLabel(
    status: TransactionStatus,
    paidVia?: PaidVia | null,
): string {
    if (status === 'paid' && paidVia === 'qris') {
        return 'Paid via QRIS';
    }

    return status === 'paid' ? 'Paid' : 'In progress';
}

export type TransactionServiceType = 'dine_in' | 'takeaway';

export function serviceTypeLabel(type: TransactionServiceType): string {
    return type === 'takeaway' ? 'Takeaway' : 'Dine-in';
}

export type TransactionAddon = {
    menu_addon_option_id: number;
    group_name: string;
    name: string;
    price: number;
};

export type TransactionItem = {
    id: number;
    transaction_id: number;
    menu_id: number;
    menu_name: string;
    quantity: number;
    weight_grams?: number | null;
    pricing_type?: 'standard' | 'weight_based';
    unit_price: number;
    line_total: number;
    addons: TransactionAddon[] | null;
    note?: string | null;
    created_at: string;
};

export type TransactionItemGroup = {
    ordered_at: string;
    items: TransactionItem[];
};

export type TransactionAdjustmentType = 'charge' | 'discount';

export type TransactionAdjustment = {
    id: number;
    transaction_id?: number;
    type: TransactionAdjustmentType;
    description: string;
    amount: number;
};

export type Transaction = {
    id: number;
    business_date?: string;
    daily_number?: number;
    transaction_number: string;
    customer_name: string;
    customer_phone: string;
    customer_phone_display?: string;
    customer_phone_country?: string;
    customer_phone_local?: string;
    service_type: TransactionServiceType;
    table_code: string | null;
    table_name?: string | null;
    status: TransactionStatus;
    paid_via?: PaidVia | null;
    total_bill: number;
    is_admin_created: boolean;
    created_at: string;
    updated_at: string;
    items?: TransactionItem[];
    adjustments?: TransactionAdjustment[];
    sales_channel?: {
        id: number;
        name: string;
        type: 'store' | 'event';
    } | null;
    sales_channel_id?: number;
};

export type TransactionOrderForm = {
    menu_id: string;
    quantity: number;
    addon_option_ids: number[];
    note?: string;
};

export type CreateTransactionForm = {
    customer_name: string;
    customer_phone: string;
    customer_phone_country: string;
    service_type: TransactionServiceType;
    items: Array<{
        menu_id: number;
        quantity: number;
        addon_option_ids: number[];
        note?: string | null;
    }>;
};
