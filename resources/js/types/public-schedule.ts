import type { StoreStatusReason } from '@/types/operating-hours';

export type PublicSession = {
    starts_at: string;
    ends_at: string;
};

export type PublicScheduleDay = {
    day_of_week: number;
    sessions: PublicSession[];
};

export type PublicSchedule = {
    date: string;
    day_of_week: number;
    reason: StoreStatusReason;
    closure_label: string | null;
    next_opening: string | null;
    days: PublicScheduleDay[];
};
