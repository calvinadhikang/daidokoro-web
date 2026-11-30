import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';

import {
    destroy,
    index as menusIndex,
    show as showMenu,
    update,
} from '@/actions/App/Http/Controllers/MenuController';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';
import {
    MenuFormFields,
    menuToForm,
    normalizeMenuFormForSubmit,
} from '@/components/admin/menu-form';
import type { Menu, MenuForm } from '@/types/menu';
import type { SalesChannelOption } from '@/types/sales-channel';

type Props = {
    menu: Menu;
    channels: SalesChannelOption[];
    assignedChannelIds: number[];
    salesChannelId: number;
    channelName: string;
    assignedToChannel: boolean;
    priceOverride: number | null;
    channelPrice: number;
};

export default function AdminMenusShow(props: Props) {
    return (
        <AdminMenusShowForm
            key={`${props.menu.id}-${props.salesChannelId}`}
            {...props}
        />
    );
}

function AdminMenusShowForm({
    menu,
    channels,
    assignedChannelIds,
    salesChannelId,
    channelName,
    assignedToChannel,
    priceOverride,
    channelPrice,
}: Props) {
    const form = useForm<MenuForm>(
        menuToForm({ ...menu, sales_channel_ids: assignedChannelIds }),
    );
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [deleteLoading, setDeleteLoading] = useState(false);
    const channelQuery = { sales_channel_id: salesChannelId };
    const priceUnit = menu.pricing_type === 'weight_based' ? ' / 100g' : '';
    const priceNote =
        priceOverride === null
            ? null
            : `On ${channelName}: ${channelPrice.toLocaleString()}${priceUnit}`;

    function handleSubmit(event: React.FormEvent) {
        event.preventDefault();
        form.transform((data) => ({
            ...normalizeMenuFormForSubmit(data),
            sales_channel_id: salesChannelId,
            _method: 'put',
        }));
        form.post(update.url(menu.id), {
            forceFormData: true,
        });
    }

    function handleChannelChange(nextChannelId: number) {
        router.get(
            showMenu.url(menu.id, {
                query: { sales_channel_id: nextChannelId },
            }),
            {},
            { preserveScroll: true },
        );
    }

    function handleConfirmDelete() {
        setDeleteLoading(true);
        router.delete(destroy.url(menu.id, { query: channelQuery }), {
            onFinish: () => {
                setDeleteLoading(false);
                setDeleteOpen(false);
            },
        });
    }

    return (
        <>
            <Head title={menu.name} />

            <ConfirmDialog
                open={deleteOpen}
                title="Delete menu?"
                description={`Delete "${menu.name}"? This cannot be undone.`}
                confirmLabel="Delete"
                variant="danger"
                loading={deleteLoading}
                onConfirm={handleConfirmDelete}
                onCancel={() => setDeleteOpen(false)}
            />

            <MenuFormFields
                form={form}
                formId="menu-edit-form"
                title={menu.name}
                backHref={menusIndex.url({ query: channelQuery })}
                submitLabel="Update menu"
                imageSrc={menu.image}
                channels={channels}
                selectedChannel={{
                    id: salesChannelId,
                    name: channelName,
                    assigned: assignedToChannel,
                    priceNote,
                    onChange: handleChannelChange,
                }}
                onSubmit={handleSubmit}
                deleteAction={
                    <button
                        type="button"
                        onClick={() => setDeleteOpen(true)}
                        className="w-full rounded-md border border-[#fda29b] px-4 py-3 text-sm font-medium text-[#b42318] dark:border-[#912018] dark:text-[#fda29b]"
                    >
                        Delete menu
                    </button>
                }
            />
        </>
    );
}
