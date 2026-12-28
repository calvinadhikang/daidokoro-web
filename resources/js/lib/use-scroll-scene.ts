import { useEffect, useEffectEvent } from 'react';
import type { RefObject } from 'react';

function clamp(value: number, min: number, max: number): number {
    return Math.min(max, Math.max(min, value));
}

function smooth(from: number, to: number, value: number): number {
    const t = clamp((value - from) / (to - from), 0, 1);

    return t * t * (3 - 2 * t);
}

function setScene(
    node: HTMLElement,
    opacity: number,
    scale: number,
    x = 0,
    y = 0,
): void {
    node.style.opacity = String(clamp(opacity, 0, 1));
    node.style.transform = `translate3d(${x}%,${y}%,0) scale(${scale})`;
}

type SceneNodes = Record<
    | 'exterior'
    | 'leftDoor'
    | 'counter'
    | 'sushi'
    | 'tuna'
    | 'omakase'
    | 'offsite'
    | 'hotspot'
    | 'railFill',
    HTMLElement
>;

function findNodes(journey: HTMLElement): SceneNodes {
    const find = (selector: string): HTMLElement => {
        const node = journey.querySelector<HTMLElement>(selector);

        if (!node) {
            throw new Error(`Missing scene element: ${selector}`);
        }

        return node;
    };

    return {
        exterior: find('.exterior'),
        leftDoor: find('.door-left'),
        counter: find('.stage-counter'),
        sushi: find('.stage-sushi'),
        tuna: find('.stage-tuna'),
        omakase: find('.stage-omakase'),
        offsite: find('.stage-offsite'),
        hotspot: find('.hotspot'),
        railFill: find('.scroll-rail > div'),
    };
}

function drawScene(nodes: SceneNodes, p: number, reducedMotion: boolean): void {
    const {
        exterior,
        leftDoor,
        counter,
        sushi,
        tuna,
        omakase,
        offsite,
        hotspot,
    } = nodes;
    const active = Math.round(p);
    const door = smooth(0.55, 1.85, p);
    const outsideAlpha = 1 - smooth(1.45, 2.17, p);
    const outsideZoom = 1 + 1.5 * smooth(0.35, 2.18, p);

    exterior.style.opacity = String(outsideAlpha);
    exterior.style.transform = `translate3d(0,${-8 * smooth(0.4, 2.1, p)}%,0) scale(${outsideZoom})`;
    exterior.style.visibility = outsideAlpha < 0.005 ? 'hidden' : 'visible';
    // As at the real entrance, only the left door opens.
    leftDoor.style.transform = reducedMotion
        ? `translateX(${-104 * door}%)`
        : `rotateY(${-108 * door}deg)`;

    const counterOpacity =
        smooth(1.05, 1.84, p) * (1 - smooth(2.61, 3.04, p)) +
        smooth(6.6, 7, p) * 0.98;
    const sushiOpacity = smooth(2.6, 3.05, p) * (1 - smooth(3.61, 4.04, p));
    const tunaOpacity = smooth(3.6, 4.05, p) * (1 - smooth(4.61, 5.05, p));
    const omakaseOpacity = smooth(4.6, 5.05, p) * (1 - smooth(5.61, 6.05, p));
    const offsiteOpacity = smooth(5.6, 6.05, p) * (1 - smooth(6.62, 7, p));

    setScene(
        counter,
        counterOpacity,
        1.13 - 0.15 * smooth(1.5, 3, p) + 0.12 * smooth(6.5, 7, p),
        -3 * smooth(2, 3, p),
    );
    setScene(
        sushi,
        sushiOpacity,
        1.25 - 0.2 * smooth(2.6, 4, p),
        -4 * smooth(2.7, 4, p),
        smooth(3, 4, p),
    );
    setScene(
        tuna,
        tunaOpacity,
        1.17 - 0.12 * smooth(3.8, 5, p),
        2 * smooth(4, 5, p),
    );
    setScene(
        omakase,
        omakaseOpacity,
        1.22 - 0.19 * smooth(4.8, 6.1, p),
        -3 * smooth(5, 6, p),
    );
    setScene(offsite, offsiteOpacity, 1.18 - 0.1 * smooth(5.8, 7, p));

    // The hotspot belongs to its scene, so it fades with it.
    const sceneOpacity =
        [0, 0, 0, sushiOpacity, tunaOpacity, omakaseOpacity, offsiteOpacity][
            active
        ] ?? 0;
    const hotspotOpacity =
        sceneOpacity *
        smooth(active - 0.2, active + 0.04, p) *
        (1 - smooth(active + 0.25, active + 0.5, p));
    const interactive = hotspotOpacity >= 0.45;

    hotspot.style.opacity = String(hotspotOpacity);
    hotspot.style.pointerEvents = interactive ? 'auto' : 'none';
    hotspot.tabIndex = interactive ? 0 : -1;
    hotspot.setAttribute('aria-hidden', String(!interactive));
}

/**
 * Drives the story scenes from the scroll position. Progress runs from 0 to
 * chapterCount - 1, where whole numbers are the resting point of a chapter.
 *
 * Styles are written straight to the DOM because they change on every scroll
 * frame; React only hears about progress through onProgress.
 */
export function useScrollScene(
    journeyRef: RefObject<HTMLElement | null>,
    chapterCount: number,
    onProgress: (progress: number) => void,
): void {
    const reportProgress = useEffectEvent(onProgress);

    useEffect(() => {
        const journey = journeyRef.current;

        if (!journey) {
            return;
        }

        const nodes = findNodes(journey);
        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
        );
        let frame = 0;

        const update = () => {
            frame = 0;

            const bounds = journey.getBoundingClientRect();
            const unit = Math.max(1, bounds.height / chapterCount);
            const progress = clamp(-bounds.top / unit, 0, chapterCount - 1);
            const scrolled = clamp(
                -bounds.top / Math.max(1, bounds.height - window.innerHeight),
                0,
                1,
            );

            drawScene(nodes, progress, reducedMotion.matches);
            nodes.railFill.style.height = `${100 * scrolled}svh`;
            reportProgress(progress);
        };
        const schedule = () => {
            if (frame === 0) {
                frame = requestAnimationFrame(update);
            }
        };

        update();
        window.addEventListener('scroll', schedule, { passive: true });
        window.addEventListener('resize', schedule);
        reducedMotion.addEventListener('change', schedule);

        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', schedule);
            window.removeEventListener('resize', schedule);
            reducedMotion.removeEventListener('change', schedule);
        };
    }, [journeyRef, chapterCount]);
}
