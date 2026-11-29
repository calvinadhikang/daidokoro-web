export type Meja = {
    id: number;
    code: string;
    name: string;
    created_at?: string;
    updated_at?: string;
};

export type MejaForm = {
    name: string;
    code: string;
};

export type MejaUpdateForm = {
    name: string;
};
