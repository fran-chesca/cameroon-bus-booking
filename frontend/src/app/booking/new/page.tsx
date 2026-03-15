// app/booking/new/page.tsx

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAuth } from '@/contexts/AuthContext';
import { schedulesApi, bookingsApi, paymentsApi } from '@/lib/api';
import { Schedule, PassengerFormData } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import {
    MapPin,
    Clock,
    Calendar,
    User,
    CreditCard,
    ArrowRight,
    Loader2,
    Bus as BusIcon,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { formatCurrency, cn, isValidCameroonPhone, formatTime } from '@/lib/utils';
import toast from 'react-hot-toast';
import Link from 'next/link';

function BookingContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { language, t } = useLanguage();
    const { user, isAuthenticated } = useAuth();

    const scheduleId = searchParams.get('schedule_id');
    const seatsParam = searchParams.get('seats');
    const passengersParam = searchParams.get('passengers');
    const passengersCount = passengersParam ? parseInt(passengersParam) : 1;
    const selectedSeats = seatsParam?.split(',') || [];

    const [schedule, setSchedule] = useState<Schedule | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [step, setStep] = useState<'passengers' | 'payment'>('passengers');
    const [bookingId, setBookingId] = useState<number | null>(null);
    const [bookingRef, setBookingRef] = useState<string | null>(null);
    const [paymentReference, setPaymentReference] = useState<string | null>(null);
    const [paymentStatus, setPaymentStatus] = useState<'pending' | 'processing' | 'successful' | 'failed'>('pending');

    // Form state
    const [guestInfo, setGuestInfo] = useState({
        name: user?.name || '',
        email: user?.email || '',
        phone: user?.phone || '',
    });

    const [passengers, setPassengers] = useState<PassengerFormData[]>(
        selectedSeats.map((seat, index) => ({
            seat_number: seat,
            first_name: index === 0 && user?.name ? user.name.split(' ')[0] : '',
            last_name: index === 0 && user?.name ? user.name.split(' ').slice(1).join(' ') : '',
            phone: index === 0 ? user?.phone || '' : '',
            email: index === 0 ? user?.email || '' : '',
            is_primary: index === 0,
        }))
    );

    const [paymentMethod, setPaymentMethod] = useState<'mtn_momo' | 'orange_money'>('mtn_momo');
    const [paymentPhone, setPaymentPhone] = useState(user?.phone || '');

    // Fetch Schedule
    useEffect(() => {
        const fetchSchedule = async () => {
            if (!scheduleId) return;
            try {
                const response = await schedulesApi.getById(parseInt(scheduleId));
                setSchedule(response.data.data);
            } catch (error) {
                console.error('Failed to fetch schedule:', error);
                toast.error(language === 'fr' ? 'Erreur de chargement' : 'Failed to load');
            } finally {
                setLoading(false);
            }
        };
        fetchSchedule();
    }, [scheduleId, language]);

    // Payment Status Polling (Real Payment Check)
    useEffect(() => {
        let interval: NodeJS.Timeout;

        // Start polling only when payment is initiated (we have a reference) and not yet successful
        if (step === 'payment' && paymentReference && paymentStatus !== 'successful') {
            interval = setInterval(async () => {
                try {
                    // This endpoint should check with Campay/Provider status
                    const response = await paymentsApi.getStatus(paymentReference);
                    const status = response.data.data.status;

                    if (status === 'successful') {
                        setPaymentStatus('successful');
                        clearInterval(interval);
                        toast.success(language === 'fr' ? 'Paiement confirmé !' : 'Payment confirmed!');
                        router.push(`/booking/success?ref=${bookingRef}`);
                    } else if (status === 'failed') {
                        setPaymentStatus('failed');
                        clearInterval(interval);
                        toast.error(language === 'fr' ? 'Paiement échoué' : 'Payment failed');
                    }
                    // If 'pending', keep polling...
                } catch (error) {
                    console.error('Polling error', error);
                }
            }, 5000); // Check every 5 seconds
        }

        return () => clearInterval(interval);
    }, [step, paymentReference, paymentStatus, bookingRef, router, language]);

    const handlePassengerChange = (index: number, field: keyof PassengerFormData, value: string) => {
        setPassengers(prev => {
            const updated = [...prev];
            updated[index] = { ...updated[index], [field]: value };
            return updated;
        });
    };

    const validatePassengers = () => {
        for (let i = 0; i < passengers.length; i++) {
            const p = passengers[i];
            if (!p.first_name || !p.last_name) {
                toast.error(language === 'fr' ? `Veuillez remplir les informations du passager ${i + 1}` : `Please fill in passenger ${i + 1} information`);
                return false;
            }
            if (p.phone && !isValidCameroonPhone(p.phone)) {
                toast.error(language === 'fr' ? `Numéro invalide pour passager ${i + 1}` : `Invalid phone for passenger ${i + 1}`);
                return false;
            }
        }

        if (!isAuthenticated) {
            if (!guestInfo.name || !guestInfo.email || !guestInfo.phone) {
                toast.error(language === 'fr' ? 'Veuillez remplir vos informations de contact' : 'Please fill in your contact information');
                return false;
            }
            if (!isValidCameroonPhone(guestInfo.phone)) {
                toast.error(language === 'fr' ? 'Numéro de contact invalide' : 'Invalid contact phone number');
                return false;
            }
        }
        return true;
    };

    const handleContinueToPayment = async () => {
        if (!validatePassengers()) return;

        setSubmitting(true);
        try {
            const bookingData: any = {
                schedule_id: parseInt(scheduleId!),
                seat_numbers: selectedSeats,
                passengers: passengers.map(p => ({
                    ...p,
                    seat_number: p.seat_number.startsWith('auto-') ? undefined : p.seat_number,
                })),
            };

            if (!isAuthenticated) {
                bookingData.guest_name = guestInfo.name;
                bookingData.guest_email = guestInfo.email;
                bookingData.guest_phone = guestInfo.phone;
            }

            const response = await bookingsApi.create(bookingData);
            const booking = response.data.data.booking;
            setBookingId(booking.id);
            setBookingRef(booking.booking_reference);
            setStep('payment');
            toast.success(language === 'fr' ? 'Réservation créée! Procédez au paiement.' : 'Booking created! Proceed to payment.');
        } catch (error: any) {
            console.error('Booking error:', error);
            toast.error(error.response?.data?.message || (language === 'fr' ? 'Erreur de réservation' : 'Booking failed'));
        } finally {
            setSubmitting(false);
        }
    };

    const handlePayment = async () => {
        if (!paymentPhone || !isValidCameroonPhone(paymentPhone)) {
            toast.error(language === 'fr' ? 'Numéro de paiement invalide' : 'Invalid payment phone number');
            return;
        }

        setSubmitting(true);
        setPaymentStatus('processing');

        try {
            // This initiates real payment via Campay
            const response = await paymentsApi.initiate({
                booking_id: bookingId!,
                payment_method: paymentMethod,
                phone_number: paymentPhone,
            });

            const payment = response.data.data.payment;
            setPaymentReference(payment.payment_reference);

            toast.success(language === 'fr'
                ? 'Veuillez confirmer le paiement sur votre téléphone (USSD)'
                : 'Please confirm payment on your phone (USSD)'
            );

            // Simulation removed. We now rely on useEffect polling above.

        } catch (error: any) {
            console.error('Payment error:', error);
            setPaymentStatus('failed');
            toast.error(error.response?.data?.message || (language === 'fr' ? 'Erreur de paiement' : 'Payment failed'));
        } finally {
            setSubmitting(false);
        }
    };

    const dateLocale = language === 'fr' ? fr : enUS;

    // Helper functions
    const getOriginName = () => {
        if (!schedule?.route) return 'Unknown';
        const origin = schedule.route.origin || schedule.route.originCity;
        return language === 'fr' ? (origin?.name_fr || 'Unknown') : (origin?.name_en || 'Unknown');
    };

    const getDestinationName = () => {
        if (!schedule?.route) return 'Unknown';
        const dest = schedule.route.destination || schedule.route.destinationCity;
        return language === 'fr' ? (dest?.name_fr || 'Unknown') : (dest?.name_en || 'Unknown');
    };

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 container-custom py-12 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </main>
                <Footer />
            </div>
        );
    }

    if (!schedule || !scheduleId || selectedSeats.length === 0) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 container-custom py-12 text-center">
                    <h1 className="text-2xl font-bold mb-4">{language === 'fr' ? 'Session expirée' : 'Session Expired'}</h1>
                    <Button asChild><Link href="/">{language === 'fr' ? 'Nouvelle recherche' : 'New Search'}</Link></Button>
                </main>
                <Footer />
            </div>
        );
    }

    const totalPrice = selectedSeats.length * schedule.base_price;
    const serviceFee = totalPrice * 0.02;
    const grandTotal = totalPrice + serviceFee;

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <main className="flex-1">
                {/* Progress Steps */}
                <div className="bg-white shadow-sm sticky top-16 z-40">
                    <div className="container-custom py-4">
                        <div className="flex items-center justify-center gap-4">
                            <div className={cn("flex items-center gap-2", step === 'passengers' ? 'text-primary' : 'text-gray-400')}>
                                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium", step === 'passengers' ? 'bg-primary text-white' : 'bg-gray-200')}>1</div>
                                <span className="hidden sm:block font-medium">{language === 'fr' ? 'Passagers' : 'Passengers'}</span>
                            </div>
                            <div className="h-px w-12 bg-gray-300" />
                            <div className={cn("flex items-center gap-2", step === 'payment' ? 'text-primary' : 'text-gray-400')}>
                                <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium", step === 'payment' ? 'bg-primary text-white' : 'bg-gray-200')}>2</div>
                                <span className="hidden sm:block font-medium">{language === 'fr' ? 'Paiement' : 'Payment'}</span>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="container-custom py-8">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Main Content */}
                        <div className="lg:col-span-2">
                            {step === 'passengers' ? (
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="flex items-center gap-2"><User className="h-5 w-5" /> {language === 'fr' ? 'Informations' : 'Passenger Info'}</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-6">
                                        {!isAuthenticated && (
                                            <div className="bg-blue-50 rounded-lg p-4 mb-6">
                                                <h3 className="font-medium mb-3">{language === 'fr' ? 'Contact' : 'Contact Info'}</h3>
                                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                    <div>
                                                        <Label>{language === 'fr' ? 'Nom complet' : 'Full Name'} *</Label>
                                                        <Input value={guestInfo.name} onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })} placeholder="John Doe" />
                                                    </div>
                                                    <div>
                                                        <Label>Email *</Label>
                                                        <Input type="email" value={guestInfo.email} onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })} placeholder="john@example.com" />
                                                    </div>
                                                    <div>
                                                        <Label>{language === 'fr' ? 'Téléphone' : 'Phone'} *</Label>
                                                        <div className="flex mt-1 relative">
                                                            <div className="flex items-center justify-center px-3 bg-gray-100 border border-r-0 border-input rounded-l-md text-gray-500 font-medium select-none">+237</div>
                                                            <Input className="rounded-l-none" value={guestInfo.phone} onChange={(e) => { const val = e.target.value.replace(/\D/g, ''); if(val.length <= 9) setGuestInfo({ ...guestInfo, phone: val }); }} placeholder="6XXXXXXXX" />
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                        {passengers.map((passenger, index) => (
                                            <div key={index} className="border rounded-lg p-4">
                                                <div className="flex justify-between mb-4"><h3 className="font-medium">Passenger {index + 1}</h3><Badge variant="outline">Seat {passenger.seat_number}</Badge></div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                    <div>
                                                        <Label>{language === 'fr' ? 'Prénom' : 'First Name'} *</Label>
                                                        <Input value={passenger.first_name} onChange={(e) => handlePassengerChange(index, 'first_name', e.target.value)} placeholder="John" />
                                                    </div>
                                                    <div>
                                                        <Label>{language === 'fr' ? 'Nom' : 'Last Name'} *</Label>
                                                        <Input value={passenger.last_name} onChange={(e) => handlePassengerChange(index, 'last_name', e.target.value)} placeholder="Doe" />
                                                    </div>
                                                    <div>
                                                        <Label>{language === 'fr' ? 'Téléphone' : 'Phone'}</Label>
                                                        <div className="flex mt-1 relative">
                                                            <div className="flex items-center justify-center px-3 bg-gray-100 border border-r-0 border-input rounded-l-md text-gray-500 font-medium select-none">+237</div>
                                                            <Input className="rounded-l-none" value={passenger.phone || ''} onChange={(e) => { const val = e.target.value.replace(/\D/g, ''); if(val.length <= 9) handlePassengerChange(index, 'phone', val); }} placeholder="6XXXXXXXX" />
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <Label>Email</Label>
                                                        <Input type="email" value={passenger.email || ''} onChange={(e) => handlePassengerChange(index, 'email', e.target.value)} placeholder="john@example.com" />
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                        <Button className="w-full" size="lg" onClick={handleContinueToPayment} disabled={submitting}>{submitting ? <Loader2 className="animate-spin" /> : 'Continue'}</Button>
                                    </CardContent>
                                </Card>
                            ) : (
                                <Card>
                                    <CardHeader><CardTitle className="flex items-center gap-2"><CreditCard className="h-5 w-5" /> Payment</CardTitle></CardHeader>
                                    <CardContent className="space-y-6">
                                        {paymentStatus === 'processing' && (
                                            <div className="text-center py-8">
                                                <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary mb-4" />
                                                <h3 className="text-xl font-bold">{language === 'fr' ? 'Traitement du paiement...' : 'Processing Payment...'}</h3>
                                                <p className="text-gray-500">{language === 'fr' ? 'Veuillez valider sur votre téléphone.' : 'Please check your phone to confirm.'}</p>
                                            </div>
                                        )}
                                        {paymentStatus !== 'processing' && (
                                            <>
                                                <div className="grid grid-cols-2 gap-4">
                                                    <button onClick={() => setPaymentMethod('mtn_momo')} className={cn("p-4 border-2 rounded-lg flex flex-col items-center gap-2", paymentMethod === 'mtn_momo' ? 'border-yellow-500 bg-yellow-50' : 'border-gray-200')}><div className="w-12 h-12 bg-yellow-500 rounded-full flex items-center justify-center text-white font-bold">MTN</div><span>MTN MoMo</span></button>
                                                    <button onClick={() => setPaymentMethod('orange_money')} className={cn("p-4 border-2 rounded-lg flex flex-col items-center gap-2", paymentMethod === 'orange_money' ? 'border-orange-500 bg-orange-50' : 'border-gray-200')}><div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-white font-bold">OM</div><span>Orange Money</span></button>
                                                </div>
                                                <div>
                                                    <Label>{language === 'fr' ? 'Numéro de téléphone' : 'Phone Number'}</Label>
                                                    <div className="flex mt-1 relative">
                                                        <div className="flex items-center justify-center px-3 bg-gray-100 border border-r-0 border-input rounded-l-md text-gray-500 font-medium select-none">+237</div>
                                                        <Input className="rounded-l-none" value={paymentPhone} onChange={(e) => { const val = e.target.value.replace(/\D/g, ''); if(val.length <= 9) setPaymentPhone(val); }} placeholder="6XXXXXXXX" />
                                                    </div>
                                                    <p className="text-sm text-gray-500 mt-1">{language === 'fr' ? 'Vous recevrez une demande de paiement sur ce numéro' : 'You will receive a payment request on this number'}</p>
                                                </div>
                                                <div className="flex gap-3"><Button variant="outline" onClick={() => setStep('passengers')}>{language === 'fr' ? 'Retour' : 'Back'}</Button><Button className="flex-1" size="lg" onClick={handlePayment} disabled={submitting}>{submitting ? <Loader2 className="animate-spin" /> : `${language === 'fr' ? 'Payer' : 'Pay'} ${formatCurrency(grandTotal)}`}</Button></div>
                                            </>
                                        )}
                                    </CardContent>
                                </Card>
                            )}
                        </div>

                        {/* Order Summary */}
                        <div className="lg:col-span-1">
                            <Card className="sticky top-32">
                                <CardHeader><CardTitle>{language === 'fr' ? 'Résumé' : 'Trip Summary'}</CardTitle></CardHeader>
                                <CardContent>
                                    <div className="flex items-center gap-3 mb-4"><div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center"><BusIcon className="h-5 w-5 text-primary" /></div><div><div className="font-medium">{schedule.agency?.company_name}</div><Badge>{schedule.bus?.bus_type}</Badge></div></div>
                                    <div className="space-y-4 mb-4">
                                        <div className="flex justify-between items-center"><div><div className="font-bold text-lg">{schedule.departure_time ? formatTime(schedule.departure_time) : 'N/A'}</div><div className="text-sm text-gray-500">{getOriginName()}</div></div><ArrowRight className="h-4 w-4 text-gray-400" /><div><div className="font-bold text-lg text-right">{schedule.arrival_time ? formatTime(schedule.arrival_time) : 'N/A'}</div><div className="text-sm text-gray-500 text-right">{getDestinationName()}</div></div></div>
                                        <div className="flex items-center gap-2 text-sm text-gray-500"><Calendar className="h-4 w-4" />{schedule.departure_date && format(new Date(schedule.departure_date), 'EEEE, d MMMM yyyy', { locale: dateLocale })}</div>
                                    </div>
                                    <Separator className="my-4" />
                                    <div className="space-y-2 text-sm"><div className="flex justify-between"><span>Base Fare</span><span>{formatCurrency(totalPrice)}</span></div><div className="flex justify-between"><span>Fees</span><span>{formatCurrency(serviceFee)}</span></div><Separator /><div className="flex justify-between font-bold text-lg"><span>Total</span><span className="text-primary">{formatCurrency(grandTotal)}</span></div></div>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default function BookingPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
                <Suspense fallback={
                    <div className="container-custom py-12 flex items-center justify-center">
                        <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                }>
                    <BookingContent />
                </Suspense>
            </main>
            <Footer />
        </div>
    );
}