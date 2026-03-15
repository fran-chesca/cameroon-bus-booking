// app/dashboard/page.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
// REMOVED Header & Footer imports to avoid duplication
import { bookingsApi } from '@/lib/api';
import { Booking } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Bus,
    CalendarDays,
    Ticket,
    Search,
    ChevronRight,
    Wallet,
    CreditCard,
    MapPin
} from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { getStatusColor, formatCurrency, formatTime } from '@/lib/utils';

export default function DashboardPage() {
    const { user } = useAuth();
    const { language, t } = useLanguage();

    const [upcomingBookings, setUpcomingBookings] = useState<Booking[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBookings = async () => {
            try {
                const response = await bookingsApi.getMyBookings({ upcoming: true });
                setUpcomingBookings(response.data.data.slice(0, 3));
            } catch (error) {
                console.error('Failed to fetch bookings:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBookings();
    }, []);

    // Safe access helpers
    const getOriginName = (booking: Booking) => {
        const origin = booking.schedule?.route?.origin || booking.schedule?.route?.originCity;
        return language === 'fr'
            ? (origin?.name_fr || 'Unknown')
            : (origin?.name_en || 'Unknown');
    };

    const getDestinationName = (booking: Booking) => {
        const dest = booking.schedule?.route?.destination || booking.schedule?.route?.destinationCity;
        return language === 'fr'
            ? (dest?.name_fr || 'Unknown')
            : (dest?.name_en || 'Unknown');
    };

    const dateLocale = language === 'fr' ? fr : enUS;

    // REMOVED min-h-screen and flex-col, using simple wrapper
    return (
        <div className="space-y-8">

            {/* Hero / Welcome Section */}
            <div className="bg-purple-700 text-primary-foreground p-8 rounded-xl relative overflow-hidden shadow-md">
                {/* Abstract Background Shapes */}
                <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                    <div>
                        <h1 className="text-3xl font-bold mb-2">
                            {t('dashboard.welcome')}, {user?.name?.split(' ')[0]}!
                        </h1>
                        <p className="text-primary-foreground/80 text-lg">
                            {language === 'fr'
                                ? 'Prêt pour votre prochaine aventure ?'
                                : 'Ready for your next adventure?'}
                        </p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm px-4 py-2 rounded-lg border border-white/20">
                        <p className="text-sm font-medium">
                            {format(new Date(), 'EEEE, d MMMM yyyy', { locale: dateLocale })}
                        </p>
                    </div>
                </div>
            </div>

            {/* Quick Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Link href="/" className="group block h-full">
                    <Card className="h-full border-none shadow-md hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 cursor-pointer">
                        <CardContent className="p-6 flex items-center gap-5">
                            <div className="w-14 h-14 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                <Search className="h-7 w-7" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors">
                                    {language === 'fr' ? 'Réserver' : 'Book Trip'}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    {language === 'fr' ? 'Trouver un bus' : 'Find a new bus'}
                                </p>
                            </div>
                            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                <ChevronRight className="h-5 w-5 text-gray-400" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/dashboard/bookings" className="group block h-full">
                    <Card className="h-full border-none shadow-md hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 cursor-pointer">
                        <CardContent className="p-6 flex items-center gap-5">
                            <div className="w-14 h-14 bg-purple-100 text-purple-600 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                <Ticket className="h-7 w-7" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors">
                                    {language === 'fr' ? 'Mes Billets' : 'My Tickets'}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    {language === 'fr' ? 'Voir l\'historique' : 'View history'}
                                </p>
                            </div>
                            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                <ChevronRight className="h-5 w-5 text-gray-400" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>

                <Link href="/track" className="group block h-full">
                    <Card className="h-full border-none shadow-md hover:shadow-lg transition-all duration-300 transform group-hover:-translate-y-1 cursor-pointer">
                        <CardContent className="p-6 flex items-center gap-5">
                            <div className="w-14 h-14 bg-orange-100 text-orange-600 rounded-2xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
                                <MapPin className="h-7 w-7" />
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary transition-colors">
                                    {language === 'fr' ? 'Suivi' : 'Tracking'}
                                </h3>
                                <p className="text-sm text-gray-500 mt-1">
                                    {language === 'fr' ? 'Suivre un trajet' : 'Track booking'}
                                </p>
                            </div>
                            <div className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                <ChevronRight className="h-5 w-5 text-gray-400" />
                            </div>
                        </CardContent>
                    </Card>
                </Link>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                {/* Left Column: Upcoming Trips */}
                <div className="xl:col-span-2 space-y-6">
                    <div className="flex items-center justify-between">
                        <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                            <CalendarDays className="h-5 w-5 text-primary" />
                            {t('dashboard.upcoming')}
                        </h2>
                        <Button variant="ghost" className="text-primary hover:text-primary/80" asChild>
                            <Link href="/dashboard/bookings">
                                {language === 'fr' ? 'Voir tout' : 'View All'}
                            </Link>
                        </Button>
                    </div>

                    {loading ? (
                        <div className="space-y-4">
                            {[...Array(2)].map((_, i) => (
                                <Skeleton key={i} className="h-48 w-full rounded-xl" />
                            ))}
                        </div>
                    ) : upcomingBookings.length === 0 ? (
                        <Card className="border-dashed border-2">
                            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                    <Bus className="h-8 w-8 text-gray-400" />
                                </div>
                                <h3 className="font-medium text-lg text-gray-900 mb-2">
                                    {t('dashboard.no_bookings')}
                                </h3>
                                <p className="text-gray-500 text-sm mb-6 max-w-xs">
                                    {language === 'fr'
                                        ? 'Vous n\'avez aucun voyage prévu pour le moment. Réservez votre prochaine aventure !'
                                        : 'You have no upcoming trips planned. Book your next adventure now!'}
                                </p>
                                <Button asChild>
                                    <Link href="/">
                                        {language === 'fr' ? 'Réserver un billet' : 'Book a Ticket'}
                                    </Link>
                                </Button>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-4">
                            {upcomingBookings.map((booking) => (
                                <Link
                                    key={booking.id}
                                    href={`/dashboard/bookings/${booking.booking_reference}`}
                                    className="block group"
                                >
                                    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow">
                                        <div className="p-6">
                                            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                                                        <Bus className="h-5 w-5 text-gray-600" />
                                                    </div>
                                                    <div>
                                                        <h4 className="font-bold text-gray-900">{booking.agency?.company_name}</h4>
                                                        <p className="text-xs text-gray-500 font-mono">
                                                            Ref: {booking.booking_reference}
                                                        </p>
                                                    </div>
                                                </div>
                                                <Badge className={`mt-2 md:mt-0 ${getStatusColor(booking.booking_status)}`}>
                                                    {booking.booking_status}
                                                </Badge>
                                            </div>

                                            <div className="flex items-center gap-6 mb-2">
                                                {/* Route Visualizer */}
                                                <div className="flex-1 flex items-center justify-between relative">
                                                    <div className="text-center z-10 bg-white pr-4">
                                                        <p className="text-2xl font-bold text-gray-900">
                                                            {booking.schedule?.departure_time ? formatTime(booking.schedule.departure_time) : 'N/A'}
                                                        </p>
                                                        <p className="text-sm font-medium text-gray-500 mt-1">
                                                            {getOriginName(booking)}
                                                        </p>
                                                    </div>

                                                    <div className="flex-1 h-px bg-gray-200 relative mx-4 hidden sm:block">
                                                        <div className="absolute left-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-gray-300"></div>
                                                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2 h-2 rounded-full bg-primary"></div>
                                                        <Bus className="absolute left-1/2 top-1/2 -translate-y-1/2 -translate-x-1/2 h-4 w-4 text-gray-400" />
                                                    </div>

                                                    <div className="text-center z-10 bg-white pl-4">
                                                        <p className="text-2xl font-bold text-gray-900">
                                                            {booking.schedule?.arrival_time ? formatTime(booking.schedule.arrival_time) : 'N/A'}
                                                        </p>
                                                        <p className="text-sm font-medium text-gray-500 mt-1">
                                                            {getDestinationName(booking)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="bg-gray-50/50 px-6 py-3 border-t border-gray-100 flex justify-between items-center">
                                            <div className="flex items-center gap-2 text-sm text-gray-600">
                                                <CalendarDays className="h-4 w-4" />
                                                <span>
                                                    {booking.schedule?.departure_date
                                                        ? format(new Date(booking.schedule.departure_date), 'EEEE, d MMM yyyy', { locale: dateLocale })
                                                        : 'N/A'}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-1 text-primary font-medium text-sm group-hover:underline">
                                                {language === 'fr' ? 'Détails' : 'Details'}
                                                <ChevronRight className="h-4 w-4" />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    )}
                </div>

                {/* Right Column: Stats & Promo */}
                <div className="space-y-6">
                    {/* Simple Stats Card */}
                    <Card className="border-none shadow-md bg-gradient-to-br from-gray-900 to-gray-800 text-white">
                        <CardContent className="p-6">
                            <div className="flex items-center gap-3 mb-6">
                                <div className="p-2 bg-white/10 rounded-lg">
                                    <Wallet className="h-5 w-5 text-white" />
                                </div>
                                <h3 className="font-semibold">
                                    {language === 'fr' ? 'Total Dépensé' : 'Total Spent'}
                                </h3>
                            </div>
                            <div className="mb-2">
                                <span className="text-3xl font-bold">
                                    {upcomingBookings.length > 0 ? formatCurrency(upcomingBookings.reduce((sum, b) => sum + (b.total_amount || 0), 0)) : '0 XAF'}
                                </span>
                            </div>
                            <p className="text-sm text-gray-400">
                                {language === 'fr' ? 'Sur les voyages à venir' : 'On upcoming trips'}
                            </p>
                        </CardContent>
                    </Card>

                    {/* Info Card */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base flex items-center gap-2">
                                <CreditCard className="h-4 w-4 text-primary" />
                                {language === 'fr' ? 'Besoin d\'aide ?' : 'Need Help?'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm text-gray-600 mb-4">
                                {language === 'fr'
                                    ? 'Notre équipe de support est disponible 24h/24 et 7j/7 pour vous aider avec vos réservations.'
                                    : 'Our support team is available 24/7 to help you with your bookings.'}
                            </p>
                            <Button variant="outline" className="w-full" asChild>
                                <Link href="/contact">
                                    {language === 'fr' ? 'Contactez le support' : 'Contact Support'}
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}