import { Head, Link, router } from '@inertiajs/react';
import { useMemo } from 'react';

import {
    create as createMenu,
    index as menusIndex,
    show as showMenu,
} from '@/actions/App/Http/Controllers/MenuController';
import { inputClassName, labelClassName } from '@/components/admin/menu-form';
import { MenuImage } from '@/components/admin/menu-image';
import {
    CategoryFilterRow,
    FilterButton,
} from '@/components/menu/category-filter-row';
import { prepareMenuList } from '@/lib/menu-list';
import type { MenuAvailabilityFilter } from '@/lib/menu-list';
import { useRememberedMenuBrowse } from '@/lib/use-remembered-menu-browse';
import type { Menu, MenuCategory } from '@/types/menu';
import type { SalesChannelOption } from '@/types/sales-channel';

type Props = {
    menus: Menu[];
    categories: MenuCategory[];
    channels: SalesChannelOption[];
    salesChannelId: number;
};

function formatPrice(price: number): string {
    return price.toLocaleString();
}

const availabilityFilters: Array<{
    value: MenuAvailabilityFilter;
    label: string;
}> = [
    { value: 'all', label: 'All' },
    { value: 'available', label: 'Available' },
    { value: 'unavailable', label: 'Unavailable' },
];

function MenuListItem({
    menu,
    salesChannelId,
}: {
    menu: Menu;
    salesChannelId: number;
}) {
    return (
        <Link
            href={showMenu.url(menu.id, {
                query: { sales_channel_id: salesChannelId },
            })}
            className="block rounded-lg border border-[#e3e3e0] bg-white p-4 active:bg-[#FDFDFC] dark:border-[#3E3E3A] dark:bg-[#161615] dark:active:bg-[#0a0a0a]"
        >
            <div className="flex items-start gap-3">
                <MenuImage
                    src={menu.image}
                    alt={menu.name}
                    className="h-16 w-16 rounded-md border border-[#e3e3e0] bg-[#FDFDFC] dark:border-[#3E3E3A] dark:bg-[#0a0a0a]"
                />
                <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                                <p className="truncate font-medium">
                                    {menu.name}
                                </p>
                                {menu.is_recommended && (
                                    <span className="shrink-0 rounded-full bg-[#eff8ff] px-2 py-0.5 text-[10px] font-medium text-[#175cd3] dark:bg-[#102a56] dark:text-[#84caff]">
                                        Recommended
                                    </span>
                                )}
                            </div>
                            <p className="mt-1 text-sm text-[#706f6c] tabular-nums dark:text-[#A1A09A]">
                                {formatPrice(menu.price)}
                                {menu.pricing_type === 'weight_based'
                                    ? ' / 100g'
                                    : ''}
                            </p>
                            {menu.description ? (
                                <p className="mt-1 line-clamp-2 text-xs leading-relaxed whitespace-pre-line text-[#706f6c] dark:text-[#A1A09A]">
                                    {menu.description}
                                </p>
                            ) : null}
                        </div>
                        <span
                            className={
                                menu.is_available
                                    ? 'shrink-0 rounded-full bg-[#ecfdf3] px-2.5 py-1 text-xs font-medium text-[#027a48] dark:bg-[#053321] dark:text-[#75e0a7]'
                                    : 'shrink-0 rounded-full bg-[#fef3f2] px-2.5 py-1 text-xs font-medium text-[#b42318] dark:bg-[#55160c] dark:text-[#fda29b]'
                            }
                        >
                            {menu.is_available ? 'Available' : 'Unavailable'}
                        </span>
                    </div>

                    {menu.addon_groups.length > 0 && (
                        <p className="mt-3 text-xs text-[#706f6c] dark:text-[#A1A09A]">
                            {menu.addon_groups
                                .map(
                                    (group) =>
                                        `${group.name} (${group.options.length})`,
                                )
                                .join(' · ')}
                        </p>
                    )}
                </div>
            </div>
        </Link>
    );
}

export default function AdminMenusIndex({
    menus,
    categories,
    channels,
    salesChannelId,
}: Props) {
    const {
        search,
        setSearch,
        browseFilter,
        setBrowseFilter,
        availability,
        setAvailability,
        listRef,
        onListScroll,
    } = useRememberedMenuBrowse();

    const groupedMenus = useMemo(
        () => prepareMenuList(menus, search, availability, browseFilter),
        [menus, search, availability, browseFilter],
    );

    const filteredCount = useMemo(
        () => groupedMenus.reduce((sum, group) => sum + group.menus.length, 0),
        [groupedMenus],
    );

    const availableMenus = menus.filter((menu) => menu.is_available);
    const isFiltering =
        search.trim() !== '' ||
        availability !== 'all' ||
        browseFilter !== 'all';

    return (
        <>
            <Head title="Menu Master" />
            <div className="flex h-[calc(100dvh-7.5rem)] flex-col px-4 py-4">
                <div className="mx-auto flex w-full max-w-lg min-w-0 shrink-0 flex-col">
                    <header className="mb-4">
                        <h1 className="text-2xl font-semibold">Menu Master</h1>
                        <p className="mt-1 text-sm text-[#706f6c] dark:text-[#A1A09A]">
                            {isFiltering
                                ? `${filteredCount} of ${menus.length} menus`
                                : `${availableMenus.length} of ${menus.length} items available`}
                        </p>
                    </header>

                    <div className="mb-3">
                        <label
                            htmlFor="menu-master-channel"
                            className={labelClassName}
                        >
                            Saluran
                        </label>
                        <select
                            id="menu-master-channel"
                            value={String(salesChannelId)}
                            onChange={(event) => {
                                router.get(
                                    menusIndex.url({
                                        query: {
                                            sales_channel_id:
                                                event.target.value,
                                        },
                                    }),
                                    {},
                                    {
                                        preserveState: true,
                                        preserveScroll: true,
                                    },
                                );
                            }}
                            className={inputClassName}
                        >
                            {channels.map((channel) => (
                                <option key={channel.id} value={channel.id}>
                                    {channel.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    <input
                        type="search"
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search menus..."
                        className={`${inputClassName} mb-3`}
                    />

                    <div className="mb-3 space-y-2">
                        <div className="flex flex-wrap gap-2">
                            {availabilityFilters.map((filter) => (
                                <FilterButton
                                    key={filter.value}
                                    active={availability === filter.value}
                                    label={filter.label}
                                    onClick={() =>
                                        setAvailability(filter.value)
                                    }
                                />
                            ))}
                        </div>
                        <CategoryFilterRow
                            categories={categories}
                            value={browseFilter}
                            onChange={setBrowseFilter}
                        />
                    </div>

                    <Link
                        href={createMenu.url({
                            query: { sales_channel_id: salesChannelId },
                        })}
                        className="mb-4 flex w-full items-center justify-center rounded-md bg-[#1b1b18] px-4 py-3 text-sm font-medium text-white dark:bg-[#EDEDEC] dark:text-[#1b1b18]"
                    >
                        Add Menu
                    </Link>
                </div>

                <div
                    ref={listRef}
                    onScroll={onListScroll}
                    className="mx-auto min-h-0 w-full max-w-lg flex-1 overflow-y-auto overscroll-contain"
                >
                    {menus.length === 0 ? (
                        <div className="rounded-lg border border-[#e3e3e0] bg-white p-10 text-center dark:border-[#3E3E3A] dark:bg-[#161615]">
                            <p className="text-[#706f6c] dark:text-[#A1A09A]">
                                No menus on this channel.
                            </p>
                        </div>
                    ) : filteredCount === 0 ? (
                        <div className="rounded-lg border border-[#e3e3e0] bg-white p-10 text-center dark:border-[#3E3E3A] dark:bg-[#161615]">
                            <p className="text-[#706f6c] dark:text-[#A1A09A]">
                                No menus match your filters.
                            </p>
                        </div>
                    ) : (
                        <div className="space-y-6 pb-4">
                            {groupedMenus.map((group, groupIndex) => (
                                <section
                                    key={`${groupIndex}-${group.letter}-${group.showUnavailableDivider ? 'unavailable' : 'available'}`}
                                >
                                    {group.showUnavailableDivider && (
                                        <p className="mb-3 text-xs font-medium tracking-wide text-[#706f6c] uppercase dark:text-[#A1A09A]">
                                            Unavailable
                                        </p>
                                    )}
                                    <h2 className="mb-3 text-sm font-semibold text-[#706f6c] dark:text-[#A1A09A]">
                                        {group.letter}
                                    </h2>
                                    <ul className="space-y-3">
                                        {group.menus.map((menu) => (
                                            <li key={menu.id}>
                                                <MenuListItem
                                                    menu={menu}
                                                    salesChannelId={
                                                        salesChannelId
                                                    }
                                                />
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}
