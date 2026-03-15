// app/agencies/[slug]/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { agenciesApi } from '@/lib/api';
import { Agency } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Bus, MapPin, CheckCircle, Phone, Mail, Link as LinkIcon } from 'lucide-react';
import Link from 'next/link';

export default function AgencyProfilePage() {
    const params = useParams();
    const { language } = useLanguage();
    const slug = params.slug as string;

    const [agency, setAgency] = useState<Agency | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAgency = async () => {
            try {
                // The backend API handles finding by ID or Slug
                const response = await agenciesApi.getById(slug);
                setAgency(response.data.data);
            } catch (error) {
                console.error('Failed to fetch agency:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAgency();
    }, [slug]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 container-custom py-12">
                    <Skeleton className="h-64 w-full mb-8 rounded-xl" />
                    <Skeleton className="h-8 w-64 mb-4" />
                    <Skeleton className="h-32 w-full" />
                </main>
                <Footer />
            </div>
        );
    }

    if (!agency) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 container-custom py-24 text-center">
                    <h1 className="text-3xl font-bold mb-4">
                        {language === 'fr' ? 'Agence non trouvée' : 'Agency Not Found'}
                    </h1>
                    <p className="text-gray-600 mb-8">
                        {language === 'fr'
                            ? 'L\'agence que vous recherchez n\'existe pas ou a été retirée.'
                            : 'The agency you are looking for does not exist or has been removed.'}
                    </p>
                    <Button asChild>
                        <Link href="/agencies">
                            {language === 'fr' ? 'Voir toutes les agences' : 'View all agencies'}
                        </Link>
                    </Button>
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Header />
            <main className="flex-1">
                {/* Agency Banner */}
                <div className="bg-primary text-white py-16 relative overflow-hidden">
                    {/* Abstract Background Shapes */}
                    <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-40 h-40 bg-white/10 rounded-full blur-2xl"></div>

                    <div className="container-custom relative z-10">
                        <div className="flex flex-col md:flex-row items-center gap-6">
                            {agency.logo ? (
                                <img
                                    src={agency.logo}
                                    alt={agency.company_name}
                                    className="w-32 h-32 rounded-xl object-cover border-4 border-white shadow-lg bg-white"
                                />
                            ) : (
                                <div className="w-32 h-32 bg-white rounded-xl flex items-center justify-center border-4 border-white shadow-lg">
                                    <Bus className="h-16 w-16 text-primary" />
                                </div>
                            )}
                            <div className="text-center md:text-left">
                                <h1 className="text-4xl font-bold mb-2">{agency.company_name}</h1>
                                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-primary-foreground/80">
                                    <div className="flex items-center gap-1">
                                        <MapPin className="h-4 w-4" />
                                        {agency.city}
                                    </div>
                                    <Badge variant="secondary" className="bg-green-100/20 text-white border-green-200/30">
                                        <CheckCircle className="h-3 w-3 mr-1" />
                                        {language === 'fr' ? 'Vérifié' : 'Verified Partner'}
                                    </Badge>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="container-custom py-12">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Main Info */}
                        <div className="lg:col-span-2 space-y-8">
                            <Card>
                                <CardHeader>
                                    <CardTitle>{language === 'fr' ? 'À propos' : 'About'}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">
                                        {language === 'fr'
                                            ? (agency.description_fr || agency.description || 'Aucune description disponible.')
                                            : (agency.description_en || agency.description || 'No description available.')}
                                    </p>
                                </CardContent>
                            </Card>

                            {/* Book Ticket Call to Action */}
                            <Card className="bg-blue-50 border-blue-100">
                                <CardContent className="p-8 text-center">
                                    <Bus className="h-12 w-12 text-primary mx-auto mb-4" />
                                    <h3 className="text-xl font-bold text-gray-900 mb-2">
                                        {language === 'fr' ? 'Voyagez avec ' : 'Travel with '} {agency.company_name}
                                    </h3>
                                    <p className="text-gray-600 mb-6">
                                        {language === 'fr'
                                            ? 'Recherchez les itinéraires et les horaires disponibles pour cette agence.'
                                            : 'Search for available routes and schedules for this agency.'}
                                    </p>
                                    <Button size="lg" asChild>
                                        <Link href={`/search?agency_id=${agency.id}`}>
                                            {language === 'fr' ? 'Voir les voyages de cette agence' : 'View trips for this agency'}
                                        </Link>
                                    </Button>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Sidebar: Contact Info */}
                        <div className="space-y-6">
                            <Card>
                                <CardHeader>
                                    <CardTitle>{language === 'fr' ? 'Contact' : 'Contact Information'}</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <div className="flex items-start gap-3">
                                        <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                                        <div>
                                            <p className="font-medium text-gray-900">{language === 'fr' ? 'Adresse' : 'Address'}</p>
                                            <p className="text-sm text-gray-600">{agency.address}</p>
                                            <p className="text-sm text-gray-600">{agency.city}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                                        <div>
                                            <p className="font-medium text-gray-900">{language === 'fr' ? 'Téléphone' : 'Phone'}</p>
                                            <p className="text-sm text-gray-600">{agency.phone}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Mail className="h-5 w-5 text-gray-400 mt-0.5" />
                                        <div>
                                            <p className="font-medium text-gray-900">Email</p>
                                            <p className="text-sm text-gray-600">{agency.email}</p>
                                        </div>
                                    </div>
                                    {agency.website && (
                                        <div className="flex items-start gap-3">
                                            <LinkIcon className="h-5 w-5 text-gray-400 mt-0.5" />
                                            <div>
                                                <p className="font-medium text-gray-900">Site Web</p>
                                                <a href={agency.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline">
                                                    {agency.website.replace(/^https?:\/\//, '')}
                                                </a>
                                            </div>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>
                            {/* NEW: Display Terminals */}
                            {agency.terminals && agency.terminals.length > 0 && (
                                <Card>
                                    <CardHeader className="pb-3 border-b border-gray-100">
                                        <CardTitle className="flex items-center gap-2 text-lg">
                                            <MapPin className="h-5 w-5 text-primary" />
                                            {language === 'fr' ? 'Nos Guichets' : 'Our Branches'}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="pt-4 space-y-4 max-h-[400px] overflow-y-auto">
                                        {agency.terminals.map((terminal) => (
                                            <div key={terminal.id} className="p-3 bg-gray-50 rounded-lg border border-gray-100">
                                                <div className="flex items-center justify-between mb-1">
                                                    <h4 className="font-semibold text-gray-900">{terminal.name}</h4>
                                                    <Badge variant="outline" className="text-xs">
                                                        {language === 'fr' ? terminal.city?.name_fr : terminal.city?.name_en}
                                                    </Badge>
                                                </div>
                                                <p className="text-sm text-gray-600 mb-1">{terminal.address}</p>
                                                {terminal.phone && (
                                                    <p className="text-xs font-medium text-primary flex items-center gap-1">
                                                        <Phone className="h-3 w-3" /> +237 {terminal.phone}
                                                    </p>
                                                )}
                                            </div>
                                        ))}
                                    </CardContent>
                                </Card>
                            )}
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}