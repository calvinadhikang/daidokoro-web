import type { ReactNode } from 'react';

import { ArrowIcon } from '@/components/about/arrow-icon';
import { HoursCard } from '@/components/about/hours-card';
import { InstagramLink } from '@/components/about/instagram-link';
import {
    INSTAGRAM_URL,
    PARKING_MAP_URL,
    RESTAURANT_MAP_URL,
} from '@/lib/about-story';
import type { PublicSchedule } from '@/types/public-schedule';

const VISITOR_NOTES: { title: ReactNode; text: string }[] = [
    {
        title: 'Tempat duduk terbatas.',
        text: 'Saat ramai, mungkin perlu menunggu.',
    },
    {
        title: 'Tidak tersedia toilet pengunjung.',
        text: 'Sebaiknya gunakan toilet sebelum datang.',
    },
    {
        title: 'Pesan sekaligus saat ramai.',
        text: 'Pilih semua pesanan sebelum dikirim.',
    },
    {
        title: 'Parkir di area yang ditunjuk.',
        text: 'Jangan parkir di depan rumah warga atau menghalangi akses.',
    },
    {
        title: <InstagramLink>Cek Instagram Stories</InstagramLink>,
        text: 'Jam dan ketersediaan ikan bisa berubah.',
    },
    {
        title: 'Periksa menu dan harga.',
        text: 'Pilihan bisa berubah; pastikan sebelum memesan.',
    },
    {
        title: 'Nikmati selagi segar.',
        text: 'Sushi paling baik disantap segera setelah disajikan.',
    },
];

function VisitorNotes() {
    return (
        <div className="visitor-notes" id="visit-rules">
            <span className="eyebrow">SEBELUM DATANG</span>
            <h3>
                Yang perlu
                <br />
                <em>diketahui.</em>
            </h3>
            <p className="rules-lede">
                Ada beberapa hal yang perlu diketahui agar kunjungan lebih
                nyaman.
            </p>
            {VISITOR_NOTES.map((note, index) => (
                <div key={note.text} className="note-row">
                    <span>{String(index + 1).padStart(2, '0')}</span>
                    <p>
                        <strong>{note.title}</strong> {note.text}
                    </p>
                </div>
            ))}
            <p className="rules-footer">
                Untuk kabar omakase dan acara khusus,{' '}
                <InstagramLink>lihat Instagram Daidokoro</InstagramLink>. Tidak
                tersedia reservasi reguler.
            </p>
        </div>
    );
}

function Location() {
    return (
        <div className="find-us" id="location">
            <div className="location-content">
                <span className="eyebrow">LOKASI &amp; PARKIR</span>
                <h3>
                    Sampai di Wiguna.
                    <br />
                    <em>Parkirnya di sini.</em>
                </h3>
                <p>
                    Dari Jl. Raya Wiguna Timur, masuk ke Jl. Wiguna Timur XI.
                    Area parkir ada di kanan, dekat pos bertanda “Parkir
                    Daidokoro Masuk Gratis”. Restoran berada lebih jauh di sisi
                    kiri jalan.
                </p>
                <div className="location-actions">
                    <a
                        href={RESTAURANT_MAP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Petunjuk arah ke restoran Daidokoro di Google Maps"
                    >
                        <span className="location-link-dot" aria-hidden="true">
                            ●
                        </span>{' '}
                        Ke Daidokoro <ArrowIcon />
                    </a>
                    <a
                        href={PARKING_MAP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Petunjuk arah ke area parkir Daidokoro di Google Maps"
                    >
                        <span
                            className="location-link-dot location-link-parking"
                            aria-hidden="true"
                        >
                            P
                        </span>{' '}
                        Ke parkir <ArrowIcon />
                    </a>
                </div>
                <p className="parking-caveat">
                    Parkir di area yang ditandai, bukan di depan rumah warga.
                </p>
            </div>
            <figure className="parking-vector">
                <img
                    src="/images/about/parking-map.svg"
                    width="757"
                    height="748"
                    loading="lazy"
                    decoding="async"
                    alt="Peta ilustrasi: Daidokoro berada di barat Jl. Wiguna Timur XI; area parkir yang ditandai P berada di sebelah timur, lebih dekat ke Jl. Raya Wiguna Timur."
                />
                <figcaption>Denah petunjuk, bukan peta berskala.</figcaption>
            </figure>
        </div>
    );
}

function Footer({ year }: { year: string }) {
    return (
        <footer className="visit-footer" aria-label="Penutup halaman">
            <div className="footer-main">
                <div className="footer-signoff">
                    <span className="footer-kicker">
                        DAIDOKORO <span aria-hidden="true">·</span> SURABAYA
                    </span>
                    <p>
                        Sampai <em>jumpa.</em>
                    </p>
                </div>
                <nav className="footer-actions" aria-label="Tautan penutup">
                    <a
                        className="footer-action"
                        href={INSTAGRAM_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Instagram resmi Daidokoro (tab baru)"
                    >
                        <span className="footer-action-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" focusable="false">
                                <rect
                                    x="3"
                                    y="3"
                                    width="18"
                                    height="18"
                                    rx="5"
                                />
                                <circle cx="12" cy="12" r="4" />
                                <circle
                                    cx="17.6"
                                    cy="6.5"
                                    r=".8"
                                    fill="currentColor"
                                    stroke="none"
                                />
                            </svg>
                        </span>
                        <span>Instagram Daidokoro</span>
                        <svg
                            className="footer-arrow"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="M7 17 17 7M8 7h9v9" />
                        </svg>
                    </a>
                    <a className="footer-action" href="#beginning">
                        <span className="footer-action-icon" aria-hidden="true">
                            <svg viewBox="0 0 24 24" focusable="false">
                                <path d="m6 12 6-6 6 6M12 6v13" />
                            </svg>
                        </span>
                        <span>Kembali ke awal</span>
                        <svg
                            className="footer-arrow"
                            viewBox="0 0 24 24"
                            aria-hidden="true"
                            focusable="false"
                        >
                            <path d="m6 12 6-6 6 6M12 6v13" />
                        </svg>
                    </a>
                </nav>
            </div>
            <div className="footer-bottom">
                <span>© {year} Daidokoro</span>
                <span>
                    Desain &amp; pengembangan{' '}
                    <a
                        href="https://ascona.co.id/karya/daidokoro-sushi-kiosk/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Ascona
                    </a>
                </span>
            </div>
        </footer>
    );
}

export function VisitSection({ schedule }: { schedule: PublicSchedule }) {
    return (
        <section
            id="visit"
            className="visit-section"
            aria-labelledby="visit-title"
        >
            <div className="visit-intro">
                <span className="eyebrow">PANDUAN / SEBELUM MAMPIR</span>
                <h2 id="visit-title">
                    Kecil, tapi akrab.<sup>*</sup>
                    <br />
                    <em>Sebelum mampir.</em>
                </h2>
                <p>
                    Beberapa hal yang perlu kamu tahu sebelum datang ke Wiguna.
                </p>
            </div>
            <div className="visit-layout">
                <HoursCard schedule={schedule} />
                <VisitorNotes />
            </div>
            <Location />
            <Footer year={schedule.date.slice(0, 4)} />
        </section>
    );
}
