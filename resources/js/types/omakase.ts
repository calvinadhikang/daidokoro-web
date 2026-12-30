export type OmakaseMenuItem = {
    id: number;
    name: string;
};

export type OmakaseGuest = {
    id: number;
    customer_id: number;
    name: string;
    phone: string;
    phone_local: string;
    phone_country: string;
    phone_display: string;
};

export type OmakaseSessionSummary = {
    id: number;
    name: string;
    date: string;
    menus_count: number;
    menu_preview: string[];
};

export type OmakaseSessionDetail = {
    id: number;
    name: string;
    date: string;
    menus_count: number;
    menus: OmakaseMenuItem[];
    customers: OmakaseGuest[];
};

export type OmakaseSessionOption = {
    id: number;
    name: string;
    date: string;
    menus_count: number;
};
