// app/track/page.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { bookingsApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TrackBookingPage() {
    const { language } = useLanguage();
    const router = useRouter();

    const [reference, setReference] = useState('');
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            const response = await bookingsApi.lookup({
                booking_reference: reference,
                email
            });

            const booking = response.data.data;
            router.push(`/booking/success?ref=${booking.booking_reference}`);
        } catch (error: any) {
            toast.error(
                language === 'fr'
                    ? 'Réservation non trouvée. Vérifiez vos informations.'
                    : 'Booking not found. Check your information.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50 flex items-center justify-center py-12 px-4">
                <Card className="w-full max-w-md">
                    <CardHeader>
                        <CardTitle className="text-2xl text-center">
                            {language === 'fr' ? 'Suivre ma réservation' : 'Track My Booking'}
                        </CardTitle>
                        <CardDescription className="text-center">
                            {language === 'fr'
                                ? 'Entrez votre référence et email pour voir votre billet'
                                : 'Enter your booking reference and email to view your ticket'}
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <Label htmlFor="reference">
                                    {language === 'fr' ? 'Référence de réservation' : 'Booking Reference'}
                                </Label>
                                <Input
                                    id="reference"
                                    placeholder="CMB-XXXXXX"
                                    value={reference}
                                    onChange={(e) => setReference(e.target.value.toUpperCase())}
                                    required
                                />
                            </div>
                            <div>
                                <Label htmlFor="email">Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="john@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full" disabled={loading}>
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        {language === 'fr' ? 'Recherche...' : 'Searching...'}
                                    </>
                                ) : (
                                    <>
                                        <Search className="mr-2 h-4 w-4" />
                                        {language === 'fr' ? 'Rechercher' : 'Track Booking'}
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </main>
            <Footer />
        </div>
    );
}