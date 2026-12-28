import { Head } from '@inertiajs/react';
import { useState } from 'react';

import { StoryHeader } from '@/components/about/story-header';
import { StoryJourney } from '@/components/about/story-journey';
import { VisitSection } from '@/components/about/visit-section';
import type { PublicSchedule } from '@/types/public-schedule';

import '../../css/about.css';

export default function About({ schedule }: { schedule: PublicSchedule }) {
    const [activeChapter, setActiveChapter] = useState(0);

    return (
        <>
            <Head title="Sushi di Wiguna, Surabaya" />

            <div className="story-page" lang="id">
                <a className="skip-link" href="#visit">
                    Lewati cerita, lihat informasi kunjungan
                </a>
                <StoryHeader active={activeChapter} />
                <main>
                    <StoryJourney
                        active={activeChapter}
                        onActiveChange={setActiveChapter}
                    />
                    <VisitSection schedule={schedule} />
                </main>
            </div>
        </>
    );
}
