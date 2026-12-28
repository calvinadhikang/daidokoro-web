import { useEffect, useEffectEvent, useRef, useState } from 'react';
import type { TouchEvent } from 'react';

import { ArrowIcon } from '@/components/about/arrow-icon';
import { HISTORY_TRAIL, STORIES } from '@/lib/about-story';
import type { StoryName, StoryPhoto } from '@/lib/about-story';
import { cn } from '@/lib/utils';

const SWIPE_DISTANCE = 36;

function StoryPhotos({ photos }: { photos: StoryPhoto[] }) {
    const [index, setIndex] = useState(0);
    const touchStart = useRef<{ x: number; y: number } | null>(null);
    const hasMany = photos.length > 1;
    const photo = photos[index];

    const step = (by: number) => {
        setIndex((index + by + photos.length) % photos.length);
    };

    const handleKey = useEffectEvent((event: KeyboardEvent) => {
        if (!hasMany) {
            return;
        }

        if (event.key === 'ArrowLeft') {
            step(-1);
        } else if (event.key === 'ArrowRight') {
            step(1);
        }
    });

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => handleKey(event);

        document.addEventListener('keydown', onKeyDown);

        return () => document.removeEventListener('keydown', onKeyDown);
    }, []);

    const handleTouchStart = (event: TouchEvent) => {
        const touch = event.touches.length === 1 ? event.touches[0] : null;

        touchStart.current = touch && { x: touch.clientX, y: touch.clientY };
    };

    const handleTouchEnd = (event: TouchEvent) => {
        const start = touchStart.current;
        const touch = event.changedTouches[0];

        touchStart.current = null;

        if (!hasMany || !start || !touch) {
            return;
        }

        const x = touch.clientX - start.x;
        const y = touch.clientY - start.y;

        // Ignore short drags and mostly vertical ones, which are scrolling.
        if (Math.abs(x) >= SWIPE_DISTANCE && Math.abs(x) > Math.abs(y) * 1.2) {
            step(x < 0 ? 1 : -1);
        }
    };

    return (
        <div className="detail-media">
            <div
                className="detail-media-frame"
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                onTouchCancel={() => {
                    touchStart.current = null;
                }}
            >
                {hasMany && (
                    <button
                        className="detail-media-nav detail-media-prev"
                        type="button"
                        aria-label="Foto sebelumnya"
                        onClick={() => step(-1)}
                    >
                        ‹
                    </button>
                )}
                <img src={photo.src} alt={photo.alt} decoding="async" />
                {hasMany && (
                    <button
                        className="detail-media-nav detail-media-next"
                        type="button"
                        aria-label="Foto berikutnya"
                        onClick={() => step(1)}
                    >
                        ›
                    </button>
                )}
            </div>
            <div className="detail-media-meta">
                {hasMany && (
                    <div
                        className="detail-media-dots"
                        aria-label="Pilihan foto"
                    >
                        {photos.map((item, itemIndex) => (
                            <button
                                key={item.src}
                                type="button"
                                className={cn(
                                    'detail-media-dot',
                                    itemIndex === index && 'is-active',
                                )}
                                aria-label={`Lihat foto ${itemIndex + 1}`}
                                aria-current={itemIndex === index}
                                onClick={() => setIndex(itemIndex)}
                            />
                        ))}
                    </div>
                )}
            </div>
            <p className="detail-media-caption">{photo.caption}</p>
        </div>
    );
}

export function StoryPanel({
    name,
    onClose,
}: {
    name: StoryName;
    onClose: () => void;
}) {
    const story = STORIES[name];
    const panelRef = useRef<HTMLElement>(null);
    const closeRef = useRef<HTMLButtonElement>(null);
    const close = useEffectEvent(onClose);

    useEffect(() => {
        closeRef.current?.focus({ preventScroll: true });
    }, [name]);

    useEffect(() => {
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                close();
            }
        };
        const onPointerDown = (event: PointerEvent) => {
            const target = event.target;

            if (
                target instanceof Element &&
                !panelRef.current?.contains(target) &&
                !target.closest('[data-story]')
            ) {
                close();
            }
        };

        document.addEventListener('keydown', onKeyDown);
        document.addEventListener('pointerdown', onPointerDown);

        return () => {
            document.removeEventListener('keydown', onKeyDown);
            document.removeEventListener('pointerdown', onPointerDown);
        };
    }, []);

    return (
        <aside
            ref={panelRef}
            className="detail-panel"
            aria-labelledby="detail-title"
            role="dialog"
            aria-modal="false"
        >
            <button
                ref={closeRef}
                className="detail-close"
                type="button"
                aria-label="Tutup cerita"
                onClick={onClose}
            >
                ✕
            </button>
            <span className="eyebrow">{story.kicker}</span>
            <h2 id="detail-title">{story.title}</h2>
            {story.photos.length > 0 && (
                <StoryPhotos key={name} photos={story.photos} />
            )}
            <p>{story.body}</p>
            {name === 'history' && (
                <ol className="history-trail" aria-label="Jejak Daidokoro">
                    {HISTORY_TRAIL.map((item) => (
                        <li key={item.year}>
                            <time dateTime={item.year}>{item.year}</time>
                            <div>
                                <strong>{item.title}</strong>
                                <span>{item.text}</span>
                            </div>
                        </li>
                    ))}
                </ol>
            )}
            <a
                className="detail-source"
                href={story.url}
                target="_blank"
                rel="noopener noreferrer"
            >
                {story.linkLabel} <ArrowIcon />
            </a>
        </aside>
    );
}
