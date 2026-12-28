import { InstagramLink } from '@/components/about/instagram-link';
import { cn } from '@/lib/utils';
import type { StoreStatusReason } from '@/types/operating-hours';
import type { PublicSchedule, PublicSession } from '@/types/public-schedule';

const DAYS = [
    { value: 1, label: 'Senin' },
    { value: 2, label: 'Selasa' },
    { value: 3, label: 'Rabu' },
    { value: 4, label: 'Kamis' },
    { value: 5, label: 'Jumat' },
    { value: 6, label: 'Sabtu' },
    { value: 0, label: 'Minggu' },
];

const BADGES: Record<StoreStatusReason, string> = {
    open: 'SESUAI JADWAL',
    outside_hours: 'DI LUAR JAM',
    weekly_closed: 'HARI INI TUTUP',
    closed_period: 'WIGUNA TUTUP SEMENTARA',
};

function formatSessions(sessions: PublicSession[]): string {
    if (sessions.length === 0) {
        return 'Tidak dijadwalkan';
    }

    return sessions
        .map((session) => `${session.starts_at}–${session.ends_at}`)
        .join(' / ');
}

export function HoursCard({ schedule }: { schedule: PublicSchedule }) {
    const isClosedPeriod = schedule.reason === 'closed_period';
    const isConfigured = schedule.days.length > 0;
    const sessionsByDay = new Map(
        schedule.days.map((day) => [day.day_of_week, day.sessions]),
    );
    const todaySessions = sessionsByDay.get(schedule.day_of_week) ?? [];

    let heading = `Hari ini · ${formatSessions(todaySessions)}`;

    if (isClosedPeriod) {
        heading = 'Dapur Wiguna tutup sementara.';
    } else if (!isConfigured) {
        heading = 'Cek jam buka hari ini.';
    } else if (schedule.reason === 'weekly_closed') {
        heading = 'Hari ini tidak menerima kunjungan.';
    }

    let weeklyTitle = 'Jadwal mingguan';

    if (!isConfigured) {
        weeklyTitle = 'Jadwal reguler belum dikonfirmasi';
    } else if (isClosedPeriod) {
        weeklyTitle = 'Jadwal reguler (sementara tidak berlaku)';
    }

    return (
        <div className="hours-card">
            <div className="hours-top">
                <span>JAM BUKA · WIB</span>
                {(isConfigured || isClosedPeriod) && (
                    <span className="hours-badge">
                        {BADGES[schedule.reason]}
                    </span>
                )}
            </div>
            <h3>{heading}</h3>
            {isClosedPeriod ? (
                <>
                    <p className="status-descriptor">
                        {schedule.next_opening
                            ? `${schedule.next_opening}. `
                            : 'Kabar buka kembali diumumkan lewat '}
                        <InstagramLink tight>Instagram Stories</InstagramLink>
                    </p>
                    {schedule.closure_label && (
                        <p className="visit-note">{schedule.closure_label}</p>
                    )}
                </>
            ) : isConfigured ? (
                <>
                    <p className="status-descriptor">
                        Jam terjadwal belum tentu berarti masih buka. Cek{' '}
                        <InstagramLink tight>Instagram Stories</InstagramLink>.
                    </p>
                    <p className="visit-note">
                        Jam dapat berubah atau berakhir lebih awal.{' '}
                        <InstagramLink tight>Instagram Stories</InstagramLink>{' '}
                        adalah acuan utama.
                    </p>
                </>
            ) : (
                <p className="status-descriptor">
                    Jadwal diumumkan lewat{' '}
                    <InstagramLink tight>Instagram Stories</InstagramLink>.
                </p>
            )}
            <details className="weekly-disclosure" open={!isClosedPeriod}>
                <summary>{weeklyTitle}</summary>
                <div className="weekly-hours" aria-label="Jadwal mingguan">
                    {isConfigured ? (
                        DAYS.map(({ value, label }) => {
                            const isToday = value === schedule.day_of_week;

                            return (
                                <div
                                    key={value}
                                    className={cn(
                                        'hours-row',
                                        isToday && 'is-today',
                                    )}
                                >
                                    <span>
                                        {label}
                                        {isToday && ' · hari ini'}
                                    </span>
                                    <strong>
                                        {formatSessions(
                                            sessionsByDay.get(value) ?? [],
                                        )}
                                    </strong>
                                </div>
                            );
                        })
                    ) : (
                        <p className="weekly-placeholder">
                            Jadwal mingguan muncul di sini setelah ditetapkan.
                        </p>
                    )}
                </div>
            </details>
            <InstagramLink className="ig-visit-link">
                Periksa Instagram Stories
            </InstagramLink>
        </div>
    );
}
