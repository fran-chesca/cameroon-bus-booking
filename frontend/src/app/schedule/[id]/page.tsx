// app/schedule/[id]/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useParams, useSearchParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { schedulesApi } from '@/lib/api';
import { Schedule, SeatAvailability } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
    MapPin,
    Clock,
    Calendar,
    Bus,
    ArrowRight,
    Info
} from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { formatCurrency, getAmenityIcon, cn, formatTime } from '@/lib/utils';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function ScheduleDetailPage() {
    const params = useParams();
    const searchParams = useSearchParams();
    const router = useRouter();
    const { language } = useLanguage();
    const { isAuthenticated } = useAuth();

    const scheduleId = params.id as string;
    const passengersCount = parseInt(searchParams.get('passengers') || '1');

    const [schedule, setSchedule] = useState<Schedule | null>(null);
    const [seatAvailability, setSeatAvailability] = useState<SeatAvailability | null>(null);
    const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [scheduleRes, seatsRes] = await Promise.all([
                    schedulesApi.getById(parseInt(scheduleId)),
                    schedulesApi.getSeatAvailability(parseInt(scheduleId)),
                ]);
                setSchedule(scheduleRes.data.data);
                setSeatAvailability(seatsRes.data.data);
            } catch (error) {
                console.error('Failed to fetch schedule:', error);
                toast.error(language === 'fr' ? 'Erreur de chargement' : 'Failed to load schedule');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [scheduleId, language]);

    // Helper function to get origin city name safely
    const getOriginName = (): string => {
        if (!schedule?.route) return 'Unknown';
        const origin = schedule.route.origin || schedule.route.originCity;
        if (!origin) return 'Unknown';
        return language === 'fr' ? origin.name_fr : origin.name_en;
    };

    // Helper function to get destination city name safely
    const getDestinationName = (): string => {
        if (!schedule?.route) return 'Unknown';
        const destination = schedule.route.destination || schedule.route.destinationCity;
        if (!destination) return 'Unknown';
        return language === 'fr' ? destination.name_fr : destination.name_en;
    };

    const handleSeatClick = (seatNumber: string) => {
        if (seatAvailability?.booked_seats?.includes(seatNumber)) {
            return; // Seat is already booked
        }

        setSelectedSeats((prev) => {
            if (prev.includes(seatNumber)) {
                return prev.filter((s) => s !== seatNumber);
            }
            if (prev.length >= passengersCount) {
                toast.error(
                    language === 'fr'
                        ? `Vous ne pouvez sélectionner que ${passengersCount} siège(s)`
                        : `You can only select ${passengersCount} seat(s)`
                );
                return prev;
            }
            return [...prev, seatNumber];
        });
    };

    const handleContinue = () => {
        if (selectedSeats.length !== passengersCount) {
            toast.error(
                language === 'fr'
                    ? `Veuillez sélectionner ${passengersCount} siège(s)`
                    : `Please select ${passengersCount} seat(s)`
            );
            return;
        }

        // Store selected seats and navigate to booking
        const bookingParams = new URLSearchParams({
            schedule_id: scheduleId,
            seats: selectedSeats.join(','),
            passengers: passengersCount.toString(),
        });

        router.push(`/booking/new?${bookingParams.toString()}`);
    };

    const dateLocale = language === 'fr' ? fr : enUS;

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 container-custom py-8">
                    <Skeleton className="h-8 w-64 mb-6" />
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <Skeleton className="h-96" />
                        </div>
                        <div>
                            <Skeleton className="h-64" />
                        </div>
                    </div>
                </main>
                <Footer />
            </div>
        );
    }

    if (!schedule) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 container-custom py-12 text-center">
                    <h1 className="text-2xl font-bold mb-4">
                        {language === 'fr' ? 'Voyage non trouvé' : 'Schedule Not Found'}
                    </h1>
                    <Button asChild>
                        <Link href="/search">{language === 'fr' ? 'Retour à la recherche' : 'Back to Search'}</Link>
                    </Button>
                </main>
                <Footer />
            </div>
        );
    }

    const totalPrice = selectedSeats.length * (schedule.base_price || 0);
    const bookedSeats = seatAvailability?.booked_seats || [];
    const totalSeats = seatAvailability?.total_seats || 0;
    const seatsPerRow = seatAvailability?.seats_per_row || 4;

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50">
                {/* Header */}
                <div className="bg-white shadow-sm">
                    <div className="container-custom py-6">
                        <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                            <Link href="/" className="hover:text-primary">
                                {language === 'fr' ? 'Accueil' : 'Home'}
                            </Link>
                            <span>/</span>
                            <Link href="/search" className="hover:text-primary">
                                {language === 'fr' ? 'Recherche' : 'Search'}
                            </Link>
                            <span>/</span>
                            <span className="text-gray-900">
                                {language === 'fr' ? 'Sélection des sièges' : 'Seat Selection'}
                            </span>
                        </div>
                        <h1 className="text-2xl font-bold">
                            {language === 'fr' ? 'Sélectionnez vos sièges' : 'Select Your Seats'}
                        </h1>
                    </div>
                </div>

                <div className="container-custom py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Seat Selection */}
                        <div className="lg:col-span-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <Bus className="h-5 w-5" />
                                        {schedule.agency?.company_name || 'Agency'} - {schedule.bus?.bus_type || 'Bus'}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {/* Trip Info */}
                                    <div className="bg-gray-50 rounded-lg p-4 mb-6">
                                        <div className="flex items-center justify-between">
                                            <div className="text-center">
                                                {/* FIXED TIME FORMAT */}
                                                <div className="text-xl font-bold">
                                                    {schedule.departure_time ? formatTime(schedule.departure_time) : 'N/A'}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {getOriginName()}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-gray-400">
                                                <div className="h-px w-16 bg-gray-300" />
                                                <Clock className="h-4 w-4" />
                                                <span className="text-sm">{schedule.route?.formatted_duration || 'N/A'}</span>
                                                <div className="h-px w-16 bg-gray-300" />
                                            </div>
                                            <div className="text-center">
                                                {/* FIXED TIME FORMAT */}
                                                <div className="text-xl font-bold">
                                                    {schedule.arrival_time ? formatTime(schedule.arrival_time) : 'N/A'}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                    {getDestinationName()}
                                                </div>
                                            </div>
                                        </div>
                                        <div className="mt-3 text-center">
                                            <Badge variant="outline">
                                                <Calendar className="h-3 w-3 mr-1" />
                                                {schedule.departure_date
                                                    ? format(new Date(schedule.departure_date), 'EEEE, MMMM d, yyyy', { locale: dateLocale })
                                                    : 'N/A'}
                                            </Badge>
                                        </div>
                                    </div>

                                    {/* Legend */}
                                    <div className="flex flex-wrap gap-4 mb-6 justify-center">
                                        <div className="flex items-center gap-2">
                                            <div className="seat seat-available w-8 h-8" />
                                            <span className="text-sm">{language === 'fr' ? 'Disponible' : 'Available'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="seat seat-selected w-8 h-8" />
                                            <span className="text-sm">{language === 'fr' ? 'Sélectionné' : 'Selected'}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="seat seat-booked w-8 h-8" />
                                            <span className="text-sm">{language === 'fr' ? 'Réservé' : 'Booked'}</span>
                                        </div>
                                    </div>

                                    {/* Seat Grid */}
                                    {seatAvailability?.seat_selection_type === 'visual' ? (
                                        <div className="flex flex-col items-center">
                                            {/* Driver */}
                                            <div className="mb-6 flex items-center gap-2 text-gray-500">
                                                <div className="w-12 h-8 bg-gray-200 rounded flex items-center justify-center text-xs">
                                                    {language === 'fr' ? 'Conducteur' : 'Driver'}
                                                </div>
                                            </div>

                                            {/* Seats */}
                                            <div
                                                className="grid gap-2"
                                                style={{
                                                    gridTemplateColumns: `repeat(${seatsPerRow}, 1fr)`
                                                }}
                                            >
                                                {Array.from({ length: totalSeats }, (_, i) => {
                                                    const seatNumber = String(i + 1);
                                                    const isBooked = bookedSeats.includes(seatNumber);
                                                    const isSelected = selectedSeats.includes(seatNumber);

                                                    return (
                                                        <button
                                                            key={seatNumber}
                                                            onClick={() => handleSeatClick(seatNumber)}
                                                            disabled={isBooked}
                                                            className={cn(
                                                                'seat',
                                                                isBooked && 'seat-booked',
                                                                isSelected && 'seat-selected',
                                                                !isBooked && !isSelected && 'seat-available'
                                                            )}
                                                        >
                                                            {seatNumber}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    ) : (
                                        /* Automatic seat assignment message */
                                        <div className="text-center py-8">
                                            <Info className="h-12 w-12 mx-auto text-blue-500 mb-4" />
                                            <h3 className="font-semibold mb-2">
                                                {language === 'fr'
                                                    ? 'Attribution automatique des sièges'
                                                    : 'Automatic Seat Assignment'}
                                            </h3>
                                            <p className="text-gray-600 mb-4">
                                                {language === 'fr'
                                                    ? 'Les sièges seront attribués automatiquement lors de la réservation.'
                                                    : 'Seats will be automatically assigned during booking.'}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                {language === 'fr' ? 'Places disponibles:' : 'Available seats:'}{' '}
                                                <span className="font-semibold">{seatAvailability?.available_seats ?? 0}</span>
                                            </p>
                                            <Button
                                                className="mt-4"
                                                onClick={() => {
                                                    // Auto-select seats for automatic assignment
                                                    const autoSeats = Array.from(
                                                        { length: passengersCount },
                                                        (_, i) => `auto-${i + 1}`
                                                    );
                                                    setSelectedSeats(autoSeats);
                                                }}
                                            >
                                                {language === 'fr' ? 'Continuer' : 'Continue'}
                                            </Button>
                                        </div>
                                    )}

                                    {/* Amenities */}
                                    <Separator className="my-6" />
                                    <div>
                                        <h3 className="font-semibold mb-3">
                                            {language === 'fr' ? 'Équipements' : 'Amenities'}
                                        </h3>
                                        <div className="flex flex-wrap gap-2">
                                            {(schedule.bus?.amenities || []).map((amenity) => (
                                                <Badge key={amenity.key} variant="secondary">
                                                    <span className="mr-1">{getAmenityIcon(amenity.key)}</span>
                                                    {language === 'fr' ? amenity.name_fr : amenity.name_en}
                                                </Badge>
                                            ))}
                                            {(!schedule.bus?.amenities || schedule.bus.amenities.length === 0) && (
                                                <span className="text-gray-500 text-sm">
                                                    {language === 'fr' ? 'Aucun équipement listé' : 'No amenities listed'}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Booking Summary */}
                        <div>
                            <Card className="sticky top-24">
                                <CardHeader>
                                    <CardTitle>
                                        {language === 'fr' ? 'Résumé' : 'Summary'}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    {/* Route */}
                                    <div className="mb-4">
                                        <div className="flex items-center gap-2 text-sm">
                                            <MapPin className="h-4 w-4 text-primary" />
                                            <span className="font-medium">
                                                {getOriginName()}
                                            </span>
                                        </div>
                                        <div className="ml-2 border-l-2 border-dashed border-gray-200 h-4" />
                                        <div className="flex items-center gap-2 text-sm">
                                            <MapPin className="h-4 w-4 text-primary" />
                                            <span className="font-medium">
                                                {getDestinationName()}
                                            </span>
                                        </div>
                                    </div>

                                    <Separator className="my-4" />

                                    {/* Details */}
                                    <div className="space-y-2 text-sm">
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">{language === 'fr' ? 'Date' : 'Date'}</span>
                                            <span>
                                                {schedule.departure_date
                                                    ? format(new Date(schedule.departure_date), 'dd/MM/yyyy')
                                                    : 'N/A'}
                                            </span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">{language === 'fr' ? 'Départ' : 'Departure'}</span>
                                            {/* FIXED TIME FORMAT */}
                                            <span>{schedule.departure_time ? formatTime(schedule.departure_time) : 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">{language === 'fr' ? 'Passagers' : 'Passengers'}</span>
                                            <span>{passengersCount}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-gray-500">{language === 'fr' ? 'Sièges sélectionnés' : 'Selected Seats'}</span>
                                            <span>{selectedSeats.length > 0 ? selectedSeats.join(', ') : '-'}</span>
                                        </div>
                                    </div>

                                    <Separator className="my-4" />

                                    {/* Pricing */}
                                    <div className="space-y-2">
                                        <div className="flex justify-between text-sm">
                                            <span className="text-gray-500">
                                                {formatCurrency(schedule.base_price || 0)} x {selectedSeats.length}
                                            </span>
                                            <span>{formatCurrency(totalPrice)}</span>
                                        </div>
                                        <div className="flex justify-between font-bold text-lg">
                                            <span>Total</span>
                                            <span className="text-primary">{formatCurrency(totalPrice)}</span>
                                        </div>
                                    </div>

                                    <Button
                                        className="w-full mt-6"
                                        size="lg"
                                        onClick={handleContinue}
                                        disabled={selectedSeats.length !== passengersCount}
                                    >
                                        {language === 'fr' ? 'Continuer' : 'Continue'}
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>

                                    <p className="text-xs text-gray-500 text-center mt-3">
                                        {language === 'fr'
                                            ? `Sélectionnez ${passengersCount} siège(s) pour continuer`
                                            : `Select ${passengersCount} seat(s) to continue`}
                                    </p>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}