// app/dashboard/bookings/[ref]/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
// REMOVED Header & Footer imports
import { useLanguage } from '@/contexts/LanguageContext';
import { bookingsApi, ticketsApi } from '@/lib/api';
import { Booking } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import {
    MapPin,
    Calendar,
    Clock,
    User,
    Bus,
    Download,
    CreditCard,
    AlertTriangle,
    ArrowLeft
} from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { getStatusColor, formatTime } from '@/lib/utils'; // Added formatTime
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function BookingDetailsPage() {
    const params = useParams();
    const router = useRouter();
    const { language } = useLanguage();
    const reference = params.ref as string;

    const [booking, setBooking] = useState<Booking | null>(null);
    const [loading, setLoading] = useState(true);
    const [cancelling, setCancelling] = useState(false);

    useEffect(() => {
        const fetchBooking = async () => {
            try {
                const response = await bookingsApi.getByReference(reference);
                setBooking(response.data.data);
            } catch (error) {
                console.error('Failed to fetch booking:', error);
                toast.error(language === 'fr' ? 'Impossible de charger la réservation' : 'Could not load booking');
            } finally {
                setLoading(false);
            }
        };

        fetchBooking();
    }, [reference, language]);

    const handleCancel = async () => {
        if (!confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir annuler cette réservation ?' : 'Are you sure you want to cancel this booking?')) {
            return;
        }

        setCancelling(true);
        try {
            await bookingsApi.cancel(reference, 'User cancelled');
            toast.success(language === 'fr' ? 'Réservation annulée avec succès' : 'Booking cancelled successfully');

            // Refresh booking data
            const response = await bookingsApi.getByReference(reference);
            setBooking(response.data.data);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to cancel');
        } finally {
            setCancelling(false);
        }
    };

    const handleDownloadTicket = async () => {
        // Just check if tickets exist
        if (!booking?.tickets || booking.tickets.length === 0) {
            toast.error("No tickets found");
            return;
        }

        const toastId = toast.loading(language === 'fr' ? 'Téléchargement...' : 'Downloading...');

        try {
            // Use the NEW method to download ALL tickets for this booking reference
            const response = await ticketsApi.downloadBooking(booking.booking_reference);

            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            // Name the file based on booking reference
            link.setAttribute('download', `Tickets-${booking.booking_reference}.pdf`);
            document.body.appendChild(link);

            link.click();

            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);

            toast.success(language === 'fr' ? 'Téléchargement terminé' : 'Download complete', { id: toastId });
        } catch (error) {
            console.error('Download error:', error);
            toast.error(language === 'fr' ? 'Erreur de téléchargement' : 'Download failed', { id: toastId });
        }
    };

    const dateLocale = language === 'fr' ? fr : enUS;

    if (loading) {
        return (
            <div className="space-y-6">
                <Skeleton className="h-8 w-64 mb-6" />
                <Skeleton className="h-96 w-full" />
            </div>
        );
    }

    if (!booking) {
        return (
            <div className="py-12 text-center">
                <h1 className="text-2xl font-bold mb-4">Not Found</h1>
                <Button asChild><Link href="/dashboard/bookings">Back</Link></Button>
            </div>
        );
    }

    const canCancel = booking.booking_status === 'confirmed' || booking.booking_status === 'pending';

    // Safe access helpers
    const originName = language === 'fr'
        ? (booking.schedule?.route?.origin?.name_fr || booking.schedule?.route?.originCity?.name_fr || 'Unknown')
        : (booking.schedule?.route?.origin?.name_en || booking.schedule?.route?.originCity?.name_en || 'Unknown');

    const destName = language === 'fr'
        ? (booking.schedule?.route?.destination?.name_fr || booking.schedule?.route?.destinationCity?.name_fr || 'Unknown')
        : (booking.schedule?.route?.destination?.name_en || booking.schedule?.route?.destinationCity?.name_en || 'Unknown');

    return (
        <div className="space-y-6">
            <Button variant="ghost" asChild className="pl-0 hover:bg-transparent -ml-2">
                <Link href="/dashboard/bookings" className="flex items-center gap-2 text-gray-500 hover:text-gray-900">
                    <ArrowLeft className="h-4 w-4" />
                    {language === 'fr' ? 'Retour aux réservations' : 'Back to bookings'}
                </Link>
            </Button>

            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h1 className="text-2xl font-bold flex items-center gap-3 text-gray-900">
                        {language === 'fr' ? 'Réservation' : 'Booking'} #{booking.booking_reference}
                        <Badge className={getStatusColor(booking.booking_status)}>
                            {booking.booking_status}
                        </Badge>
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {language === 'fr' ? 'Effectuée le' : 'Booked on'} {format(new Date(booking.created_at || new Date()), 'PPP', { locale: dateLocale })}
                    </p>
                </div>

                <div className="flex gap-2">
                    {booking.booking_status === 'confirmed' && (
                        <Button onClick={handleDownloadTicket}>
                            <Download className="mr-2 h-4 w-4" />
                            {language === 'fr' ? 'Billet PDF' : 'PDF Ticket'}
                        </Button>
                    )}
                    {canCancel && (
                        <Button variant="destructive" onClick={handleCancel} disabled={cancelling}>
                            {language === 'fr' ? 'Annuler' : 'Cancel'}
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Info */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Bus className="h-5 w-5" />
                                {language === 'fr' ? 'Détails du voyage' : 'Trip Details'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-start justify-between mb-6">
                                <div>
                                    <div className="text-sm text-gray-500 mb-1">{language === 'fr' ? 'Départ' : 'Departure'}</div>
                                    {/* FIXED TIME FORMAT */}
                                    <div className="font-bold text-lg">{booking.schedule?.departure_time ? formatTime(booking.schedule.departure_time) : 'N/A'}</div>
                                    <div className="text-gray-700">
                                        {originName}
                                    </div>
                                    <div className="text-sm text-gray-500">
                                        {format(new Date(booking.schedule?.departure_date || new Date()), 'PPP', { locale: dateLocale })}
                                    </div>
                                </div>
                                <div className="flex flex-col items-center pt-2">
                                    <div className="text-xs text-gray-400 mb-1">
                                        {booking.schedule?.route?.formatted_duration}
                                    </div>
                                    <div className="flex items-center text-gray-300">
                                        <div className="h-px w-12 bg-gray-300" />
                                        <Bus className="h-4 w-4 mx-2" />
                                        <div className="h-px w-12 bg-gray-300" />
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="text-sm text-gray-500 mb-1">{language === 'fr' ? 'Arrivée' : 'Arrival'}</div>
                                    {/* FIXED TIME FORMAT */}
                                    <div className="font-bold text-lg">{booking.schedule?.arrival_time ? formatTime(booking.schedule.arrival_time) : 'N/A'}</div>
                                    <div className="text-gray-700">
                                        {destName}
                                    </div>
                                </div>
                            </div>

                            <Separator className="my-4" />

                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-gray-500 block">{language === 'fr' ? 'Agence' : 'Agency'}</span>
                                    <span className="font-medium">{booking.agency?.company_name}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 block">{language === 'fr' ? 'Bus' : 'Bus'}</span>
                                    <span className="font-medium">{booking.schedule?.bus?.bus_type}</span>
                                </div>
                                <div>
                                    <span className="text-gray-500 block">{language === 'fr' ? 'Téléphone Agence' : 'Agency Phone'}</span>
                                    <span className="font-medium">{booking.agency?.phone}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                {language === 'fr' ? 'Passagers' : 'Passengers'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {booking.passengers?.map((passenger, index) => (
                                    <div key={index} className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                                                <User className="h-4 w-4 text-gray-500" />
                                            </div>
                                            <div>
                                                <div className="font-medium">{passenger.first_name} {passenger.last_name}</div>
                                                <div className="text-sm text-gray-500">{passenger.phone || '-'}</div>
                                            </div>
                                        </div>
                                        <Badge variant="outline">
                                            {language === 'fr' ? 'Siège' : 'Seat'} {passenger.seat_number}
                                        </Badge>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Info */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <CreditCard className="h-5 w-5" />
                                {language === 'fr' ? 'Paiement' : 'Payment'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-500">{language === 'fr' ? 'Statut' : 'Status'}</span>
                                    <Badge className={getStatusColor(booking.payment_status)}>
                                        {booking.payment_status}
                                    </Badge>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-500">{language === 'fr' ? 'Méthode' : 'Method'}</span>
                                    <span className="font-medium capitalize">
                                        {booking.payments?.[0]?.payment_method?.replace('_', ' ') || '-'}
                                    </span>
                                </div>
                                <Separator />
                                <div className="flex justify-between font-bold text-lg">
                                    <span>Total</span>
                                    <span className="text-primary">{booking.formatted_total}</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-blue-50 border-blue-100">
                        <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                                <AlertTriangle className="h-5 w-5 text-blue-600 mt-0.5" />
                                <div>
                                    <h4 className="font-medium text-blue-900 mb-1">
                                        {language === 'fr' ? 'Besoin d\'aide ?' : 'Need Help?'}
                                    </h4>
                                    <p className="text-sm text-blue-700">
                                        {language === 'fr'
                                            ? 'Contactez l\'agence directement pour toute modification urgente.'
                                            : 'Contact the agency directly for urgent changes.'}
                                    </p>
                                    <div className="mt-2 font-medium text-blue-800">
                                        {booking.agency?.phone}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}