import type { ReactNode } from 'react';

import { ArrowIcon } from '@/components/about/arrow-icon';
import { INSTAGRAM_URL } from '@/lib/about-story';

export function InstagramLink({
    children,
    className = 'ig-inline-link',
    tight = false,
}: {
    children: ReactNode;
    className?: string;
    tight?: boolean;
}) {
    return (
        <a
            className={className}
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
        >
            {children}
            {!tight && ' '}
            <ArrowIcon />
        </a>
    );
}
