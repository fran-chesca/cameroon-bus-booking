// lib/utils.ts

import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistance, parseISO } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format currency
export function formatCurrency(amount: number, currency: string = 'XAF'): string {
  return new Intl.NumberFormat('fr-CM', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' ' + currency;
}

// Format date
export function formatDate(
    date: string | Date,
    formatStr: string = 'PPP',
    locale: string = 'en'
): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return format(dateObj, formatStr, {
    locale: locale === 'fr' ? fr : enUS,
  });
}

// Format time (AM/PM)
export function formatTime(time: string): string {
  // If time is already formatted as "06:00 AM" by backend, just return it
  if (time.includes('M')) return time;

  // If time is "HH:mm:ss" or "HH:mm", convert to AM/PM
  const [hours, minutes] = time.split(':');
  const h = parseInt(hours);
  const ampm = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 || 12;
  return `${h12}:${minutes} ${ampm}`;
}

// Format duration
export function formatDuration(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;

  if (hours > 0 && mins > 0) {
    return `${hours}h ${mins}min`;
  } else if (hours > 0) {
    return `${hours}h`;
  } else {
    return `${mins}min`;
  }
}

// Format relative time
export function formatRelativeTime(date: string | Date, locale: string = 'en'): string {
  const dateObj = typeof date === 'string' ? parseISO(date) : date;
  return formatDistance(dateObj, new Date(), {
    addSuffix: true,
    locale: locale === 'fr' ? fr : enUS,
  });
}

// Generate seat numbers array
export function generateSeatNumbers(total: number): string[] {
  return Array.from({ length: total }, (_, i) => String(i + 1));
}

// Get status color class
export function getStatusColor(status: string): string {
  const colors: Record<string, string> = {
    // Booking status
    pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    confirmed: 'bg-green-100 text-green-800 border-green-200',
    cancelled: 'bg-red-100 text-red-800 border-red-200',
    completed: 'bg-blue-100 text-blue-800 border-blue-200',
    no_show: 'bg-gray-100 text-gray-800 border-gray-200',
    refunded: 'bg-purple-100 text-purple-800 border-purple-200',

    // Payment status
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
    processing: 'bg-blue-100 text-blue-800',

    // Schedule status
    scheduled: 'bg-green-100 text-green-800',
    boarding: 'bg-blue-100 text-blue-800',
    departed: 'bg-gray-100 text-gray-800',
    arrived: 'bg-gray-100 text-gray-800',
    delayed: 'bg-yellow-100 text-yellow-800',

    // Agency status
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
    suspended: 'bg-red-100 text-red-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',

    // Ticket status
    used: 'bg-blue-100 text-blue-800',
    expired: 'bg-gray-100 text-gray-800',
  };

  return colors[status] || 'bg-gray-100 text-gray-800';
}

// Get bus type color
export function getBusTypeColor(type: string): string {
  const colors: Record<string, string> = {
    Classic: 'bg-blue-100 text-blue-800 hover:bg-blue-200',
    VIP: 'bg-purple-100 text-purple-800 hover:bg-purple-200',
  };

  return colors[type] || 'bg-gray-100 text-gray-800';
}

// Get amenity icon (emoji or lucide component name)
export function getAmenityIcon(key: string): string {
  const icons: Record<string, string> = {
    ac: '❄️',
    wifi: '📶',
    tv: '📺',
    usb: '🔌',
    refreshments: '🍿',
    toilet: '🚻',
    legroom: '🦵',
  };

  return icons[key] || '✓';
}

// Truncate text
export function truncate(str: string, length: number): string {
  if (str.length <= length) return str;
  return str.slice(0, length) + '...';
}

// Validate Cameroon phone number
// Validate Cameroon phone number (Starts with 6, followed by 8 digits)
export function isValidCameroonPhone(phone: string): boolean {
  // Remove spaces
  const cleaned = phone.replace(/\s/g, '');

  // Check if it matches 6XXXXXXXX
  return /^6[0-9]{8}$/.test(cleaned);
}

// Format phone number
export function formatPhone(phone: string): string {
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.startsWith('237')) {
    return `+237 ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)} ${cleaned.slice(9)}`;
  }
  return `+237 ${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6)}`;
}

// Calculate countdown
export function getCountdown(expiresAt: string): {
  minutes: number;
  seconds: number;
  expired: boolean;
} {
  const now = new Date();
  const expiry = parseISO(expiresAt);
  const diff = expiry.getTime() - now.getTime();

  if (diff <= 0) {
    return { minutes: 0, seconds: 0, expired: true };
  }

  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  return { minutes, seconds, expired: false };
}

// Storage helpers
export const storage = {
  get: (key: string) => {
    if (typeof window === 'undefined') return null;
    const item = localStorage.getItem(key);
    try {
      return item ? JSON.parse(item) : null;
    } catch {
      return item;
    }
  },

  set: (key: string, value: unknown) => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  },

  remove: (key: string) => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },
};