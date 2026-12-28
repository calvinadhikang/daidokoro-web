export const INSTAGRAM_URL = 'https://www.instagram.com/daidokorosushikiosk/';

export const RESTAURANT_MAP_URL = 'https://maps.app.goo.gl/DtqS5NfxydJMZUEd8';

export const PARKING_MAP_URL =
    'https://maps.app.goo.gl/QMnAKuLWhHTkPxaaA?g_st=ic';

export type StoryName = 'history' | 'menu' | 'tuna' | 'omakase' | 'beyond';

export type StoryPhoto = {
    src: string;
    alt: string;
    caption: string;
};

export type Story = {
    kicker: string;
    title: string;
    body: string;
    url: string;
    linkLabel: string;
    photos: StoryPhoto[];
};

export const STORIES: Record<StoryName, Story> = {
    history: {
        kicker: 'JEJAK DAPUR',
        title: 'Dari food truck ke Wiguna.',
        body: 'Andreas merintis Daidokoro pada 2013 dari sebuah mobil dengan etalase sushi dan freezer. Setelah berganti lokasi dan melewati pandemi, ia dan keluarganya melanjutkan dapurnya di Wiguna.',
        url: 'https://www.instagram.com/p/DOP1HAngM0Y/',
        linkLabel: 'Tonton wawancara Andreas oleh Gastronusa',
        photos: [],
    },
    menu: {
        kicker: '04 / IKAN DARI PERAIRAN KITA',
        title: 'Ada banyak ikan yang belum kita kenal.',
        body: 'Banyak tamu datang untuk salmon. Andreas juga ingin mereka mencoba ikan dari perairan Indonesia. Kadang, ia menawarkan sedikit ikan untuk dicicipi. Sementara itu, sushi yang sudah akrab di lidah pelanggan tetap menjadi bagian penting dari usaha Daidokoro.',
        url: 'https://www.instagram.com/p/DObFoh8klGd/',
        linkLabel: 'Tonton liputan ikan oleh Gastronusa',
        photos: [
            {
                src: '/images/about/photos/fish-at-counter.webp',
                alt: 'Ikan utuh ditunjukkan di area counter dapur.',
                caption: 'Ikan utuh diperlihatkan di counter Daidokoro.',
            },
            {
                src: '/images/about/photos/fish-preparation.webp',
                alt: 'Potongan ikan di atas nampan; pisau dan meja persiapan tampak di belakang.',
                caption: 'Persiapan ikan sebelum disajikan.',
            },
        ],
    },
    tuna: {
        kicker: '05 / AYOKEPO · MEI 2023',
        title: 'Tuna 55 kg, dipotong langsung.',
        body: 'Dalam acara AyoKepo pada 26–28 Mei 2023, Daidokoro memperlihatkan proses pemotongan tuna seberat 55 kg. Sashimi tuna dibagikan gratis kepada pengunjung. Ada pula sashimi salmon.',
        url: 'https://www.instagram.com/p/Csu_HpsB4SM/',
        linkLabel: 'Lihat unggahan Daidokoro',
        photos: [
            {
                src: '/images/about/photos/tuna-event-table.webp',
                alt: 'Dua orang berada di dekat tuna berukuran besar pada meja demonstrasi.',
                caption: 'Tuna 55 kg di AyoKepo, Mei 2023.',
            },
            {
                src: '/images/about/photos/tuna-cutting.webp',
                alt: 'Pisau menyentuh tuna besar di atas meja demonstrasi.',
                caption: 'Proses pemotongan tuna di hadapan pengunjung.',
            },
        ],
    },
    omakase: {
        kicker: '06 / OMAKASE',
        title: 'Omakase di depan counter.',
        body: 'Sesi omakase memberi kesempatan menikmati hidangan dari dekat. Jadwal dan ketentuannya diumumkan melalui Instagram Daidokoro, bukan melalui reservasi reguler.',
        url: INSTAGRAM_URL,
        linkLabel: 'Lihat informasi omakase di Instagram Daidokoro',
        photos: [
            {
                src: '/images/about/photos/omakase-counter.webp',
                alt: 'Area kerja di balik counter, dengan seseorang menyiapkan hidangan.',
                caption: 'Suasana di balik counter Daidokoro.',
            },
            {
                src: '/images/about/photos/omakase-course.webp',
                alt: 'Potongan ikan putih pada piring keramik gelap berisi saus berwarna kuning.',
                caption: 'Salah satu sajian yang disiapkan di counter.',
            },
        ],
    },
    beyond: {
        kicker: '07 / KOLABORASI',
        title: 'Daidokoro di luar Wiguna.',
        body: 'Daidokoro pernah hadir dalam kolaborasi dan acara di luar lokasinya. Kabar acara berikutnya dapat diikuti melalui Instagram Daidokoro.',
        url: INSTAGRAM_URL,
        linkLabel: 'Lihat kegiatan Daidokoro di Instagram',
        photos: [
            {
                src: '/images/about/photos/nordic-nigiri-and-drink.webp',
                alt: 'Sepotong nigiri pada piring di dekat gelas berisi minuman merah.',
                caption:
                    'Nigiri dan minuman dalam kolaborasi Daidokoro × Nordic.',
            },
        ],
    },
};

export const HISTORY_TRAIL = [
    {
        year: '2013',
        title: 'Mulai dari food truck',
        text: 'Sushi pertama Daidokoro dijual lewat food truck, lengkap dengan etalase dan freezer.',
    },
    {
        year: '2015',
        title: 'G-Walk, Citraland',
        text: 'Daidokoro berjualan di G-Walk, Citraland.',
    },
    {
        year: '2019',
        title: 'BG Junction',
        text: 'Daidokoro juga berjualan di BG Junction.',
    },
    {
        year: '2020',
        title: 'Dapur di Wiguna',
        text: 'Mulai melayani pesanan online dari Wiguna.',
    },
    {
        year: '2022',
        title: 'Makan di tempat',
        text: 'Tamu kembali bisa menikmati sushi langsung di Wiguna.',
    },
];

export type Chapter = {
    id: string;
    name: string;
    eyebrow: string;
    title: [string, string];
    body: string;
    align: 'left' | 'right' | 'center';
    story?: { name: StoryName; label: string };
    hotspot?: { label: string; left: string; top: string };
};

export const CHAPTERS: Chapter[] = [
    {
        id: 'beginning',
        name: 'SELAMAT DATANG',
        eyebrow: 'SURABAYA · DAPUR KECIL, BANYAK CERITA',
        title: ['Di balik pintu ini,', 'ada banyak cerita.'],
        body: 'Dimulai dari food truck pada 2013, Daidokoro terus berjalan hingga menemukan dapurnya di Wiguna.',
        align: 'left',
    },
    {
        id: 'threshold-step',
        name: 'MASUK PERLAHAN',
        eyebrow: '02 / DI AMBANG PINTU',
        title: ['Dari food truck', 'ke Wiguna.'],
        body: 'Pada 2020, Daidokoro mulai melayani pesanan online dari Wiguna setelah beberapa kali berpindah tempat. Tahun 2022, tamu kembali bisa makan di tempat.',
        align: 'right',
        story: { name: 'history', label: 'Jejak Daidokoro' },
    },
    {
        id: 'counter',
        name: 'OBROLAN DI COUNTER',
        eyebrow: '03 / DI DEPAN COUNTER',
        title: ['Rasanya seperti', 'bertamu ke rumah teman.'],
        body: 'Andreas dan istrinya mengurus dapur ini bersama. Di depan counter, obrolan hadir begitu saja, di sela menyiapkan sushi.',
        align: 'left',
    },
    {
        id: 'fish',
        name: 'IKAN LOKAL',
        eyebrow: '04 / IKAN DARI PERAIRAN KITA',
        title: ['Kenalan dengan ikan', 'dari laut kita.'],
        body: 'Banyak tamu datang mencari salmon. Andreas juga ingin mengenalkan ikan dari perairan Indonesia, satu per satu, lewat rasa dan cerita.',
        align: 'right',
        story: { name: 'menu', label: 'Cerita ikan lokal' },
        hotspot: { label: 'Lihat cerita ikan', left: '65%', top: '53%' },
    },
    {
        id: 'tuna',
        name: 'DI BALIK SAJIAN',
        eyebrow: '05 / DI BALIK SAJIAN',
        title: ['Tuna 55 kg,', 'dipotong di depan pengunjung.'],
        body: 'Pada AyoKepo, Mei 2023, Daidokoro memperlihatkan pemotongan tuna seberat 55 kg. Sashiminya dibagikan gratis kepada pengunjung.',
        align: 'left',
        story: { name: 'tuna', label: 'Cerita tuna 55 kg' },
        hotspot: { label: 'Cerita tuna', left: '64%', top: '48%' },
    },
    {
        id: 'omakase',
        name: 'OMAKASE',
        eyebrow: '06 / OMAKASE DI DAIDOKORO',
        title: ['Omakase, lebih dekat', 'dengan prosesnya.'],
        body: 'Sesi omakase berlangsung lebih dekat dengan proses penyajian. Jadwal dan ketentuannya diumumkan melalui Instagram.',
        align: 'right',
        story: { name: 'omakase', label: 'Tentang omakase' },
        hotspot: { label: 'Omakase', left: '59%', top: '46%' },
    },
    {
        id: 'beyond',
        name: 'DI LUAR DAPUR',
        eyebrow: '07 / DI LUAR DAPUR',
        title: ['Daidokoro juga hadir', 'di luar Wiguna.'],
        body: 'Daidokoro juga pernah hadir di luar dapurnya lewat kolaborasi dan sajian untuk acara khusus.',
        align: 'left',
        story: { name: 'beyond', label: 'Lihat kolaborasi' },
        hotspot: { label: 'Cerita kolaborasi', left: '68%', top: '48%' },
    },
    {
        id: 'last-step',
        name: 'SEBELUM MAMPIR',
        eyebrow: '08 / SEBELUM MAMPIR',
        title: ['Sebelum mampir,', 'ada yang perlu kamu tahu.'],
        body: 'Sebelum datang, periksa jam kunjungan, lokasi parkir, dan hal-hal penting lainnya.',
        align: 'center',
    },
];

export function chapterNumber(index: number): string {
    return String(index + 1).padStart(2, '0');
}
