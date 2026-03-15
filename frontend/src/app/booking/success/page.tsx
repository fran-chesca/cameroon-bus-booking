// app/booking/success/page.tsx

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { bookingsApi } from '@/lib/api';
import { Booking } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
    CheckCircle,
    Download,
    Calendar,
    Clock,
    User,
    Bus,
    Loader2,
    Copy
} from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import Link from 'next/link';
import toast from 'react-hot-toast';

function SuccessContent() {
    const searchParams = useSearchParams();
    const { language } = useLanguage();
    const bookingRef = searchParams.get('ref');

    const [booking, setBooking] = useState<Booking | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchBooking = async () => {
            if (!bookingRef) return;
            try {
                const response = await bookingsApi.getByReference(bookingRef);
                setBooking(response.data.data);
            } catch (error) {
                console.error('Failed to fetch booking:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchBooking();
    }, [bookingRef]);

    const copyReference = () => {
        if (booking) {
            navigator.clipboard.writeText(booking.booking_reference);
            toast.success(language === 'fr' ? 'Référence copiée!' : 'Reference copied!');
        }
    };

    const dateLocale = language === 'fr' ? fr : enUS;

    // Helper to get city names safely
    const getOriginName = () => {
        if (!booking?.schedule?.route) return 'Unknown';
        const origin = booking.schedule.route.origin || booking.schedule.route.originCity;
        return language === 'fr'
            ? (origin?.name_fr || origin?.name || 'Unknown')
            : (origin?.name_en || origin?.name || 'Unknown');
    };

    const getDestinationName = () => {
        if (!booking?.schedule?.route) return 'Unknown';
        const dest = booking.schedule.route.destination || booking.schedule.route.destinationCity;
        return language === 'fr'
            ? (dest?.name_fr || dest?.name || 'Unknown')
            : (dest?.name_en || dest?.name || 'Unknown');
    };

    if (loading) {
        return (
            <div className="container-custom py-12 flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin" />
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="container-custom py-12 text-center">
                <h1 className="text-2xl font-bold mb-4">
                    {language === 'fr' ? 'Réservation non trouvée' : 'Booking Not Found'}
                </h1>
                <Button asChild>
                    <Link href="/">{language === 'fr' ? 'Retour à l\'accueil' : 'Back to Home'}</Link>
                </Button>
            </div>
        );
    }

    return (
        <div className="bg-gray-50 min-h-screen py-12">
            <div className="container-custom max-w-2xl">
                {/* Success Header */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-20 h-20 bg-green-100 rounded-full mb-4">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                    <h1 className="text-3xl font-bold text-green-600 mb-2">
                        {language === 'fr' ? 'Réservation confirmée!' : 'Booking Confirmed!'}
                    </h1>
                    <p className="text-gray-600">
                        {language === 'fr'
                            ? 'Votre billet a été envoyé par email et SMS'
                            : 'Your ticket has been sent via email and SMS'}
                    </p>
                </div>

                {/* Booking Reference */}
                <Card className="mb-6">
                    <CardContent className="py-6">
                        <div className="text-center">
                            <p className="text-sm text-gray-500 mb-1">
                                {language === 'fr' ? 'Référence de réservation' : 'Booking Reference'}
                            </p>
                            <div className="flex items-center justify-center gap-2">
                                <span className="text-2xl font-bold font-mono">{booking.booking_reference}</span>
                                <Button variant="ghost" size="icon" onClick={copyReference}>
                                    <Copy className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Trip Details */}
                <Card className="mb-6">
                    <CardContent className="py-6">
                        <h2 className="font-semibold mb-4">
                            {language === 'fr' ? 'Détails du voyage' : 'Trip Details'}
                        </h2>

                        {/* Agency */}
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                                <Bus className="h-5 w-5 text-primary" />
                            </div>
                            <div>
                                <div className="font-medium">{booking.agency?.company_name || 'Agency'}</div>
                                <Badge className="text-xs">{booking.schedule?.bus?.bus_type || 'Standard'}</Badge>
                            </div>
                        </div>

                        {/* Route & Time */}
                        <div className="bg-gray-50 rounded-lg p-4 mb-4">
                            <div className="flex items-center gap-2 mb-2">
                                <Calendar className="h-4 w-4 text-gray-400" />
                                <span>
                                    {booking.schedule?.departure_date
                                        ? format(new Date(booking.schedule.departure_date), 'EEEE, d MMMM yyyy', { locale: dateLocale })
                                        : 'Date N/A'}
                                </span>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-xl font-bold">{booking.schedule?.departure_time || '--:--'}</div>
                                    <div className="text-sm text-gray-500">
                                        {getOriginName()}
                                    </div>
                                </div>
                                <div className="text-center">
                                    <Clock className="h-4 w-4 mx-auto text-gray-400 mb-1" />
                                    <span className="text-xs text-gray-500">
                                        {booking.schedule?.route?.formatted_duration || '--h'}
                                    </span>
                                </div>
                                <div className="text-right">
                                    <div className="text-xl font-bold">{booking.schedule?.arrival_time || '--:--'}</div>
                                    <div className="text-sm text-gray-500">
                                        {getDestinationName()}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Passengers & Seats */}
                        <div className="mb-4">
                            <h3 className="text-sm font-medium text-gray-500 mb-2">
                                {language === 'fr' ? 'Passagers' : 'Passengers'}
                            </h3>
                            {booking.passengers?.map((passenger, index) => (
                                <div key={index} className="flex items-center justify-between py-2">
                                    <div className="flex items-center gap-2">
                                        <User className="h-4 w-4 text-gray-400" />
                                        <span>{passenger.full_name || passenger.first_name}</span>
                                    </div>
                                    <Badge variant="outline">
                                        {language === 'fr' ? 'Siège' : 'Seat'} {passenger.seat_number}
                                    </Badge>
                                </div>
                            ))}
                        </div>

                        <Separator className="my-4" />

                        {/* Total */}
                        <div className="flex justify-between font-bold text-lg">
                            <span>Total</span>
                            <span className="text-primary">{booking.formatted_total}</span>
                        </div>
                    </CardContent>
                </Card>

                {/* Actions */}
                <div className="flex flex-col sm:flex-row gap-3">
                    <Button className="flex-1" asChild>
                        <Link href={`/dashboard/bookings/${booking.booking_reference}`}>
                            <Download className="mr-2 h-4 w-4" />
                            {language === 'fr' ? 'Télécharger le billet' : 'Download Ticket'}
                        </Link>
                    </Button>
                    <Button variant="outline" className="flex-1" asChild>
                        <Link href="/dashboard/bookings">
                            {language === 'fr' ? 'Voir mes réservations' : 'View My Bookings'}
                        </Link>
                    </Button>
                </div>

                {/* Important Info */}
                <div className="mt-8 bg-blue-50 rounded-lg p-4">
                    <h3 className="font-semibold mb-2">
                        {language === 'fr' ? 'Informations importantes' : 'Important Information'}
                    </h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                        <li>• {language === 'fr' ? 'Présentez-vous 30 minutes avant le départ' : 'Arrive 30 minutes before departure'}</li>
                        <li>• {language === 'fr' ? 'Munissez-vous d\'une pièce d\'identité valide' : 'Bring a valid ID'}</li>
                        <li>• {language === 'fr' ? 'Montrez votre billet (PDF ou QR code) au conducteur' : 'Show your ticket (PDF or QR code) to the driver'}</li>
                    </ul>
                </div>
            </div>
        </div>
    );
}

export default function BookingSuccessPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
                <Suspense fallback={
                    <div className="container-custom py-12 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                }>
                    <SuccessContent />
                </Suspense>
            </main>
            <Footer />
        </div>
    );
}