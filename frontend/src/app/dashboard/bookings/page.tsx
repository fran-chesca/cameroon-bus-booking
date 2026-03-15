// app/dashboard/bookings/page.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { bookingsApi } from '@/lib/api';
import { Booking } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Bus,
    Calendar,
    Clock,
    ArrowRight,
    Search
} from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { getStatusColor, formatTime } from '@/lib/utils'; // Added formatTime

export default function BookingsPage() {
    const { language, t } = useLanguage();
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await bookingsApi.getMyBookings();
                setBookings(response.data.data);
            } catch (error) {
                console.error('Failed to fetch bookings:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    const dateLocale = language === 'fr' ? fr : enUS;

    // Safe access helpers
    const getOriginName = (booking: Booking) => {
        const origin = booking.schedule?.route?.origin || booking.schedule?.route?.originCity;
        return language === 'fr'
            ? (origin?.name_fr || origin?.name || 'Unknown')
            : (origin?.name_en || origin?.name || 'Unknown');
    };

    const getDestinationName = (booking: Booking) => {
        const dest = booking.schedule?.route?.destination || booking.schedule?.route?.destinationCity;
        return language === 'fr'
            ? (dest?.name_fr || dest?.name || 'Unknown')
            : (dest?.name_en || dest?.name || 'Unknown');
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        {language === 'fr' ? 'Mes Réservations' : 'My Bookings'}
                    </h1>
                    <p className="text-gray-500">
                        {language === 'fr' ? 'Gérez vos voyages passés et à venir' : 'Manage your past and upcoming trips'}
                    </p>
                </div>
                <Button asChild>
                    <Link href="/">
                        {language === 'fr' ? 'Nouvelle Réservation' : 'New Booking'}
                    </Link>
                </Button>
            </div>

            {loading ? (
                <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} className="h-32 w-full rounded-xl" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <Card className="border-dashed border-2 bg-gray-50/50">
                    <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                            <Bus className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-xl font-medium text-gray-900 mb-2">
                            {language === 'fr' ? 'Aucune réservation trouvée' : 'No bookings found'}
                        </h3>
                        <p className="text-gray-500 mb-6 max-w-sm">
                            {language === 'fr'
                                ? 'Vous n\'avez pas encore effectué de réservation. Commencez votre voyage dès aujourd\'hui !'
                                : 'You haven\'t made any bookings yet. Start your journey today!'}
                        </p>
                        <Button asChild>
                            <Link href="/">
                                <Search className="mr-2 h-4 w-4" />
                                {language === 'fr' ? 'Rechercher un bus' : 'Search for buses'}
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-4">
                    {bookings.map((booking) => (
                        <Link
                            key={booking.id}
                            href={`/dashboard/bookings/${booking.booking_reference}`}
                            className="block group"
                        >
                            <Card className="hover:shadow-md transition-all duration-200 border-gray-200 hover:border-primary/50 cursor-pointer">
                                <CardContent className="p-6">
                                    <div className="flex flex-col md:flex-row justify-between gap-6">
                                        {/* Left Info */}
                                        <div className="flex-1 space-y-4">
                                            <div className="flex items-center justify-between md:justify-start gap-4">
                                                <Badge variant="outline" className="font-mono text-xs text-gray-500 bg-gray-50">
                                                    {booking.booking_reference}
                                                </Badge>
                                                <Badge className={getStatusColor(booking.booking_status)}>
                                                    {booking.booking_status}
                                                </Badge>
                                            </div>

                                            <div className="flex items-center gap-3 text-lg font-bold text-gray-900">
                                                <span>{getOriginName(booking)}</span>
                                                <ArrowRight className="h-5 w-5 text-gray-400" />
                                                <span>{getDestinationName(booking)}</span>
                                            </div>

                                            <div className="flex flex-wrap gap-4 text-sm text-gray-600">
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar className="h-4 w-4 text-primary" />
                                                    {booking.schedule?.departure_date && format(new Date(booking.schedule.departure_date), 'PPP', { locale: dateLocale })}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-4 w-4 text-primary" />
                                                    {booking.schedule?.departure_time ? formatTime(booking.schedule.departure_time) : 'N/A'}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Bus className="h-4 w-4 text-primary" />
                                                    {booking.agency?.company_name}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Right Price */}
                                        <div className="flex flex-row md:flex-col justify-between items-end gap-2 md:pl-6 md:border-l border-gray-100 min-w-[120px]">
                                            <div className="text-right">
                                                <div className="text-xs text-gray-500 uppercase font-medium mb-1">Total</div>
                                                <div className="text-xl font-bold text-primary">
                                                    {booking.formatted_total}
                                                </div>
                                            </div>
                                            <Button variant="ghost" size="sm" className="text-primary group-hover:underline p-0 h-auto font-medium">
                                                {language === 'fr' ? 'Voir détails' : 'View details'}
                                                <ArrowRight className="ml-1 h-3 w-3" />
                                            </Button>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}