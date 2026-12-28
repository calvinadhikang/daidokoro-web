import { useRef, useState } from 'react';
import type { ReactNode } from 'react';

import { ArrowIcon } from '@/components/about/arrow-icon';
import { InstagramLink } from '@/components/about/instagram-link';
import { StoryPanel } from '@/components/about/story-panel';
import { CHAPTERS, chapterNumber } from '@/lib/about-story';
import type { Chapter, StoryName } from '@/lib/about-story';
import { useScrollScene } from '@/lib/use-scroll-scene';
import { cn } from '@/lib/utils';

type OpenStory = { name: StoryName; chapter: number };

function Lantern({ side }: { side: 'left' | 'right' }) {
    return (
        <div className={`lantern lantern-${side}`} aria-hidden="true">
            <span>
                ラ<br />ー<br />メ<br />ン
            </span>
        </div>
    );
}

function Exterior() {
    return (
        <div className="exterior">
            <div className="street-glow" />
            <div className="wood-beams" />
            <div className="exterior-left" />
            <div className="exterior-right" />
            <div className="roof-edge" aria-hidden="true" />
            <div className="facade-plaque" aria-label="Papan nama Daidokoro">
                <span aria-hidden="true">
                    台<br />所
                </span>
            </div>
            <div className="facade-window" aria-hidden="true" />
            <Lantern side="left" />
            <Lantern side="right" />
            <div className="threshold" aria-label="Pintu masuk Daidokoro">
                <div className="threshold-inside" />
                <div className="door-half door-left">
                    <div className="lattice" />
                    <div className="door-handle" />
                </div>
                <div className="door-half door-right">
                    <div className="lattice" />
                </div>
            </div>
            <div className="noren" aria-hidden="true">
                <span className="noren-copy">いらっしゃいませ</span>
                <span className="noren-panel noren-panel-1" />
                <span className="noren-panel noren-panel-2" />
                <span className="noren-panel noren-panel-3" />
            </div>
            <div className="entrance-sign" aria-hidden="true">
                TIDAK TERSEDIA TOILET
            </div>
            <div className="street-floor" />
            <div className="floor-reflection" />
        </div>
    );
}

function Beat({
    chapter,
    index,
    isActive,
    className,
    intro,
    children,
}: {
    chapter: Chapter;
    index: number;
    isActive: boolean;
    className?: string;
    intro?: ReactNode;
    children?: ReactNode;
}) {
    const Heading = index === 0 ? 'h1' : 'h2';

    return (
        <section
            id={chapter.id}
            className={cn('beat', className, isActive && 'is-active')}
        >
            <div className={`copy copy-${chapter.align}`}>
                <span className="eyebrow">
                    {index === 0 && (
                        <>
                            <i />{' '}
                        </>
                    )}
                    {chapter.eyebrow}
                </span>
                <Heading>
                    {chapter.title[0]}
                    <br />
                    <em>{chapter.title[1]}</em>
                </Heading>
                <p>
                    {chapter.body}
                    {intro}
                </p>
                {children}
            </div>
        </section>
    );
}

export function StoryJourney({
    active,
    onActiveChange,
}: {
    active: number;
    onActiveChange: (chapter: number) => void;
}) {
    const [story, setStory] = useState<OpenStory | null>(null);

    const journey = useRef<HTMLDivElement>(null);

    useScrollScene(journey, CHAPTERS.length, (progress) => {
        onActiveChange(Math.round(progress));

        // More than half a chapter, so touch-scroll settling doesn't
        // dismiss a story that was only just opened.
        if (story && Math.abs(progress - story.chapter) > 0.6) {
            setStory(null);
        }
    });

    const activeChapter = CHAPTERS[active];
    const activeStory = activeChapter.story;

    return (
        <>
            <div ref={journey} className="journey">
                <div className="stage">
                    <div className="stage-scene stage-counter" />
                    <div className="stage-scene stage-sushi" />
                    <div className="stage-scene stage-tuna" />
                    <div className="stage-scene stage-omakase" />
                    <div className="stage-scene stage-offsite" />
                    <Exterior />
                    <div className="cinema-vignette" />
                    <div className="film-grain" />
                    <div className="scene-marker">
                        <span>{chapterNumber(active)}</span>
                        <span className="marker-line" />
                        <span>{chapterNumber(CHAPTERS.length - 1)}</span>
                    </div>
                    <button
                        type="button"
                        className="hotspot"
                        data-story={activeStory?.name}
                        hidden={!activeChapter.hotspot}
                        aria-expanded={story !== null}
                        style={{
                            left: activeChapter.hotspot?.left,
                            top: activeChapter.hotspot?.top,
                        }}
                        onClick={() => {
                            if (activeStory) {
                                setStory({
                                    name: activeStory.name,
                                    chapter: active,
                                });
                            }
                        }}
                    >
                        <span className="hotspot-pulse" />
                        <span className="hotspot-label">
                            {activeChapter.hotspot?.label}
                        </span>
                    </button>
                </div>
                <div className="beats">
                    {CHAPTERS.map((chapter, index) => {
                        const isActive = index === active;

                        if (index === 0) {
                            return (
                                <Beat
                                    key={chapter.id}
                                    chapter={chapter}
                                    index={index}
                                    isActive={isActive}
                                    className="beat-opening"
                                >
                                    <a
                                        className="opening-disclaimer"
                                        href="#visit-rules"
                                    >
                                        Kecil, tapi akrab<sup>*</sup>{' '}
                                        <span>
                                            Baca dulu sebelum mampir{' '}
                                            <ArrowIcon />
                                        </span>
                                    </a>
                                    <span className="scroll-prompt">
                                        GULIR UNTUK MASUK{' '}
                                        <ArrowIcon direction="down" />
                                    </span>
                                </Beat>
                            );
                        }

                        if (index === CHAPTERS.length - 1) {
                            return (
                                <Beat
                                    key={chapter.id}
                                    chapter={chapter}
                                    index={index}
                                    isActive={isActive}
                                    intro={
                                        <>
                                            {' '}
                                            <InstagramLink>
                                                Cek Instagram Stories
                                            </InstagramLink>
                                        </>
                                    }
                                >
                                    <a className="end-link" href="#visit">
                                        Panduan kunjungan{' '}
                                        <ArrowIcon direction="down" />
                                    </a>
                                </Beat>
                            );
                        }

                        const chapterStory = chapter.story;

                        return (
                            <Beat
                                key={chapter.id}
                                chapter={chapter}
                                index={index}
                                isActive={isActive}
                                className={
                                    index === 1 ? 'beat-threshold' : undefined
                                }
                            >
                                {chapterStory && (
                                    <button
                                        type="button"
                                        className="story-trigger"
                                        data-story={chapterStory.name}
                                        onClick={() =>
                                            setStory({
                                                name: chapterStory.name,
                                                chapter: index,
                                            })
                                        }
                                    >
                                        {chapterStory.label} <ArrowIcon />
                                    </button>
                                )}
                            </Beat>
                        );
                    })}
                </div>
                <div className="scroll-rail" aria-hidden="true">
                    <div />
                </div>
            </div>
            {story && (
                <StoryPanel name={story.name} onClose={() => setStory(null)} />
            )}
        </>
    );
}
