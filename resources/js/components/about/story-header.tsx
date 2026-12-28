import { useEffect, useState } from 'react';

import { ArrowIcon } from '@/components/about/arrow-icon';
import { CHAPTERS, chapterNumber } from '@/lib/about-story';
import { cn } from '@/lib/utils';

const HEADER_BOTTOM = 100;

export function StoryHeader({ active }: { active: number }) {
    const [isOverVisit, setIsOverVisit] = useState(false);

    // The visit section is light, so the header needs a solid background there.
    useEffect(() => {
        const update = () => {
            const visit = document.getElementById('visit');

            setIsOverVisit(
                visit !== null &&
                    visit.getBoundingClientRect().top <= HEADER_BOTTOM,
            );
        };

        update();
        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);

        return () => {
            window.removeEventListener('scroll', update);
            window.removeEventListener('resize', update);
        };
    }, []);

    return (
        <header className={cn('site-head', isOverVisit && 'over-visit')}>
            <a
                className="brand"
                href="#beginning"
                aria-label="Kembali ke awal cerita"
            >
                <span className="brand-icon">
                    <img
                        src="/images/about/logo.png"
                        alt=""
                        width="44"
                        height="44"
                    />
                </span>
                <span>
                    DAIDOKORO<small>SURABAYA</small>
                </span>
            </a>
            <div className="head-chapter">
                <span className="head-rule" />
                <span>
                    {chapterNumber(active)} — {CHAPTERS[active].name}
                </span>
            </div>
            <div className="head-actions">
                <a className="visit-shortcut" href="/menu">
                    <span className="visit-shortcut-text">Menu</span>
                    <ArrowIcon />
                </a>
                <a className="visit-shortcut" href="#visit">
                    <span className="visit-shortcut-text">Jam buka</span>
                    <ArrowIcon />
                </a>
            </div>
        </header>
    );
}
