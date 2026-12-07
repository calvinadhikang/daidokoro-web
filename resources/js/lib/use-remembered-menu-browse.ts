import {
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import type { UIEvent } from 'react';

import {
    readMenuBrowseMemory,
    writeMenuBrowseMemory,
} from '@/lib/menu-browse-memory';
import type { MenuAvailabilityFilter, MenuBrowseFilter } from '@/lib/menu-list';

export function useRememberedMenuBrowse() {
    const [pathname] = useState(() =>
        typeof window === 'undefined' ? '' : window.location.pathname,
    );
    const [memory] = useState(() => readMenuBrowseMemory(pathname));
    const [search, setSearch] = useState(memory.search);
    const [browseFilter, setBrowseFilter] = useState<MenuBrowseFilter>(
        memory.browseFilter,
    );
    const [availability, setAvailability] = useState<MenuAvailabilityFilter>(
        memory.availability,
    );
    const scrollTopRef = useRef(memory.scrollTop);
    const listRef = useRef<HTMLDivElement>(null);
    const didRestoreScroll = useRef(false);

    const persist = useCallback(
        (scrollTop: number) => {
            scrollTopRef.current = scrollTop;
            writeMenuBrowseMemory(pathname, {
                search,
                browseFilter,
                availability,
                scrollTop,
            });
        },
        [availability, browseFilter, pathname, search],
    );

    useEffect(() => {
        persist(scrollTopRef.current);
    }, [persist]);

    useLayoutEffect(() => {
        if (didRestoreScroll.current) {
            return;
        }

        const node = listRef.current;

        if (node === null) {
            return;
        }

        if (scrollTopRef.current > 0) {
            node.scrollTop = scrollTopRef.current;
        }

        didRestoreScroll.current = true;
    });

    function onListScroll(event: UIEvent<HTMLDivElement>) {
        persist(event.currentTarget.scrollTop);
    }

    return {
        search,
        setSearch,
        browseFilter,
        setBrowseFilter,
        availability,
        setAvailability,
        listRef,
        onListScroll,
    };
}
