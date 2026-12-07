import type { MenuAvailabilityFilter, MenuBrowseFilter } from '@/lib/menu-list';

export type RememberedMenuBrowse = {
    search: string;
    browseFilter: MenuBrowseFilter;
    availability: MenuAvailabilityFilter;
    scrollTop: number;
};

const emptyMemory: RememberedMenuBrowse = {
    search: '',
    browseFilter: 'all',
    availability: 'all',
    scrollTop: 0,
};

function memoryKey(pathname: string): string {
    return `daidokoro.menu-browse:${pathname}`;
}

function parseBrowseFilter(value: unknown): MenuBrowseFilter {
    if (value === 'all' || value === 'recommended') {
        return value;
    }

    if (typeof value === 'number' && Number.isInteger(value) && value > 0) {
        return value;
    }

    if (typeof value === 'string' && /^\d+$/.test(value)) {
        return Number(value);
    }

    return 'all';
}

function parseAvailability(value: unknown): MenuAvailabilityFilter {
    if (value === 'all' || value === 'available' || value === 'unavailable') {
        return value;
    }

    return 'all';
}

export function readMenuBrowseMemory(pathname: string): RememberedMenuBrowse {
    if (typeof sessionStorage === 'undefined') {
        return emptyMemory;
    }

    try {
        const raw = sessionStorage.getItem(memoryKey(pathname));

        if (raw === null) {
            return emptyMemory;
        }

        const parsed = JSON.parse(raw) as Partial<RememberedMenuBrowse>;
        const scrollTop =
            typeof parsed.scrollTop === 'number' &&
            Number.isFinite(parsed.scrollTop) &&
            parsed.scrollTop > 0
                ? parsed.scrollTop
                : 0;

        return {
            search: typeof parsed.search === 'string' ? parsed.search : '',
            browseFilter: parseBrowseFilter(parsed.browseFilter),
            availability: parseAvailability(parsed.availability),
            scrollTop,
        };
    } catch {
        return emptyMemory;
    }
}

export function writeMenuBrowseMemory(
    pathname: string,
    value: RememberedMenuBrowse,
): void {
    try {
        sessionStorage.setItem(memoryKey(pathname), JSON.stringify(value));
    } catch {
        // Ignore private-mode and quota errors.
    }
}
