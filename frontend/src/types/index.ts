// types/index.ts

export interface User {
    id: number;
    name: string;
    email: string;
    phone: string | null;
    role: 'passenger' | 'agency' | 'admin';
    status: 'active' | 'inactive' | 'suspended';
    preferred_language: 'en' | 'fr';
    avatar: string | null;
    email_verified?: boolean;
    created_at?: string;
    agency?: Agency | null;
}

export interface City {
    id: number;
    name?: string;
    name_en: string;
    name_fr: string;
    slug: string;
    region: string;
    region_display?: string;
    coordinates?: {
        latitude: number;
        longitude: number;
    };
    latitude?: number;
    longitude?: number;
    is_active: boolean;
}

export interface Route {
    id: number;
    origin?: City;
    destination?: City;
    originCity?: City;
    destinationCity?: City;
    origin_city_id: number;
    destination_city_id: number;
    route_name?: string;
    distance_km: number;
    estimated_duration_minutes: number;
    formatted_duration: string;
    stops?: string[] | null;
    stops_count?: number;
    is_active: boolean;
}

// Add this interface
export interface Terminal {
    id: number;
    name: string;
    address: string;
    phone: string | null;
    is_main_branch: boolean;
    city: {
        id: number;
        name_en: string;
        name_fr: string;
        region: string;
    } | null;
}


export interface Agency {
    id: number;
    company_name: string;
    slug: string;
    logo: string | null;
    banner?: string | null;
    description?: string | null;
    description_en?: string | null;
    description_fr?: string | null;
    license_number?: string;
    address: string;
    city: string;
    phone: string;
    whatsapp?: string | null;
    email: string;
    website?: string | null;
    seat_selection_type: 'visual' | 'automatic';
    verification_status?: 'pending' | 'approved' | 'rejected';
    is_verified: boolean;
    status?: 'active' | 'inactive' | 'suspended';
    rejection_reason?: string;
    statistics?: AgencyStatistics;
    buses_count?: number;
    terminals?: Terminal[]; // <--- ADD THIS LINE
    created_at?: string;
    verified_at?: string | null;
}

export interface AgencyStatistics {
    total_buses: number;
    active_buses: number;
    total_schedules: number;
    upcoming_schedules: number;
    total_bookings: number;
    confirmed_bookings: number;
    total_revenue: number;
}

export interface Bus {
    id: number;
    bus_number: string;
    plate_number?: string;
    brand?: string | null;
    model?: string | null;
    year?: number | null;
    bus_type: 'Classic' | 'VIP';
    bus_type_label?: {
        en: string;
        fr: string;
        color: string;
    };
    total_seats: number;
    seats_per_row: number;
    seat_layout?: SeatRow[][];
    amenities: Amenity[];
    images?: string[];
    status?: 'active' | 'maintenance' | 'inactive';
    has_ac?: boolean;
    has_wifi?: boolean;
    has_tv?: boolean;
    has_usb_charging?: boolean;
    has_refreshments?: boolean;
    has_toilet?: boolean;
    has_legroom?: boolean;
    agency?: {
        id: number;
        company_name: string;
        slug: string;
    };
    created_at?: string;
    updated_at?: string;
}

export interface SeatRow {
    number: string;
    type: 'regular' | 'vip' | 'disabled' | 'aisle';
    available: boolean;
}

export interface Amenity {
    key: string;
    name_en: string;
    name_fr: string;
}

export interface Schedule {
    id: number;
    route: Route;
    bus: Bus;
    agency: {
        id: number;
        company_name: string;
        slug: string;
        logo: string | null;
        seat_selection_type: 'visual' | 'automatic';
    };
    departure_date: string;
    departure_time: string;
    arrival_time: string;
    departure_datetime?: string;
    base_price: number;
    vip_price?: number | null;
    formatted_price?: string;
    total_seats: number;
    available_seats: number;
    booked_seats: string[];
    booking_percentage?: number;
    status: 'scheduled' | 'boarding' | 'departed' | 'arrived' | 'cancelled' | 'delayed';
    status_color?: string;
    status_reason?: string | null;
    delayed_departure_time?: string | null;
    is_bookable: boolean;
    is_recurring?: boolean;
    recurring_days?: string[] | null;
    created_at?: string;
    updated_at?: string;
}

export interface ScheduleSearchResult {
    id: number;
    agency: {
        id: number;
        name: string;
        slug: string;
        logo: string | null;
        seat_selection_type: 'visual' | 'automatic';
    };
    origin: {
        id: number;
        name: string;
    };
    destination: {
        id: number;
        name: string;
    };
    bus_type: string;
    amenities: Amenity[];
    departure_date: string;
    departure_time: string;
    arrival_time: string;
    duration: string;
    price: number;
    formatted_price: string;
    available_seats: number;
    total_seats: number;
    is_bookable: boolean;
}

export interface SeatAvailability {
    schedule_id: number;
    bus_type: string;
    total_seats: number;
    available_seats: number;
    booked_seats: string[];
    seats_per_row: number;
    seat_layout: SeatRow[][];
    seat_selection_type: 'visual' | 'automatic';
    base_price: number;
    vip_price: number | null;
}

export interface Booking {
    id: number;
    booking_reference: string;
    customer?: {
        name: string;
        email: string | null;
        phone: string | null;
    };
    user_id?: number | null;
    guest_name?: string | null;
    guest_email?: string | null;
    guest_phone?: string | null;
    schedule: Schedule;
    schedule_id?: number;
    agency: {
        id: number;
        company_name: string;
        phone: string;
    };
    agency_id?: number;
    seat_numbers: string[];
    formatted_seats?: string;
    number_of_seats: number;
    subtotal: number;
    service_fee: number;
    discount: number;
    total_amount: number;
    formatted_total?: string;
    booking_status: 'pending' | 'confirmed' | 'cancelled' | 'completed' | 'no_show' | 'refunded';
    booking_status_color?: string;
    payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partial';
    payment_status_color?: string;
    passengers: Passenger[];
    tickets?: Ticket[];
    payments?: Payment[];
    special_requests?: string | null;
    boarding_point?: string | null;
    dropping_point?: string | null;
    can_cancel?: boolean;
    refund_amount?: number;
    cancelled_at?: string | null;
    cancellation_reason?: string | null;
    expires_at?: string | null;
    is_expired?: boolean;
    created_at?: string;
    updated_at?: string;
}

export interface Passenger {
    id: number;
    booking_id?: number;
    seat_number: string;
    first_name: string;
    last_name: string;
    full_name?: string;
    phone?: string | null;
    email?: string | null;
    id_type?: 'cni' | 'passport' | 'other' | null;
    id_type_label?: string;
    id_number?: string | null;
    gender?: 'male' | 'female' | 'other' | null;
    date_of_birth?: string | null;
    age?: number | null;
    is_primary: boolean;
    ticket?: Ticket;
}

export interface Payment {
    id: number;
    booking_id?: number;
    payment_reference: string;
    amount: number;
    formatted_amount?: string;
    currency: string;
    payment_method: 'mtn_momo' | 'orange_money' | 'cash' | 'bank_transfer' | 'card';
    payment_method_label?: {
        en: string;
        fr: string;
        icon: string;
    };
    phone_number?: string;
    transaction_id?: string | null;
    status: 'pending' | 'processing' | 'successful' | 'failed' | 'cancelled' | 'refunded';
    status_color?: string;
    failure_reason?: string | null;
    refund_amount?: number | null;
    refunded_at?: string | null;
    paid_at?: string | null;
    created_at?: string;
}

export interface Ticket {
    id: number;
    booking_id?: number;
    passenger_id?: number;
    ticket_number: string;
    qr_code_url?: string | null;
    qr_code?: string | null;
    pdf_url?: string | null;
    pdf_path?: string | null;
    qr_code_data?: string;
    status: 'active' | 'used' | 'cancelled' | 'expired';
    status_color?: string;
    is_validated: boolean;
    validated_at?: string | null;
    download_count?: number;
    passenger?: Passenger;
    booking_reference?: string;
    created_at?: string;
}

// API Response Types
export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data: T;
}

export interface PaginatedResponse<T> {
    success: boolean;
    message: string;
    data: T[];
    meta: {
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number | null;
        to: number | null;
    };
    links: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}

export interface AuthResponse {
    user: User;
    token: string;
    token_type: string;
}

export interface SearchParams {
    origin_city_id: number;
    destination_city_id: number;
    departure_date: string;
    passengers?: number;
    bus_type?: string;
    sort_by?: 'price' | 'departure_time' | 'duration';
    sort_order?: 'asc' | 'desc';
}

export interface BookingFormData {
    schedule_id: number;
    seat_numbers: string[];
    guest_name?: string;
    guest_email?: string;
    guest_phone?: string;
    passengers: PassengerFormData[];
    special_requests?: string;
    boarding_point?: string;
    dropping_point?: string;
}

export interface PassengerFormData {
    seat_number: string;
    first_name: string;
    last_name: string;
    phone?: string;
    email?: string;
    id_type?: 'cni' | 'passport' | 'other';
    id_number?: string;
    gender?: 'male' | 'female' | 'other';
    is_primary?: boolean;
}

export interface AgencyStatistics {
    total_buses: number;
    active_buses: number;
    total_schedules: number;
    upcoming_schedules: number;
    total_bookings: number;
    confirmed_bookings: number;
    total_revenue: number;
}

// Default export to ensure module
export default {};