// app/agencies/page.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { agenciesApi } from '@/lib/api';
import { Agency } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';
import { Bus, MapPin, Search, CheckCircle, ArrowRight } from 'lucide-react';
import { FadeIn } from '@/components/ui/animations';

export default function AgenciesPage() {
    const { language } = useLanguage();
    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchAgencies = async () => {
            try {
                const response = await agenciesApi.getAll();
                setAgencies(response.data.data);
            } catch (error) {
                console.error('Failed to fetch agencies:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAgencies();
    }, []);

    const filteredAgencies = agencies.filter(agency =>
        agency.company_name.toLowerCase().includes(search.toLowerCase()) ||
        agency.city.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Header />
            <main className="flex-1">

                {/* Clean Hero Section without overlapping margins */}
                <div className="bg-gradient-to-r from-purple-700 via-purple-600 to-blue-700 text-white py-16 md:py-20 relative overflow-hidden shadow-md">
                    {/* Background decoration - Set to pointer-events-none so it doesn't block anything */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute -top-20 -right-20 w-80 h-80 bg-white/10 rounded-full blur-3xl"></div>
                        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-blue-500/20 rounded-full blur-3xl"></div>
                    </div>

                    <div className="container-custom relative z-10">
                        <div className="max-w-3xl mx-auto text-center">
                            <h1 className="text-4xl md:text-5xl font-extrabold mb-4 tracking-tight">
                                {language === 'fr' ? 'Nos Agences Partenaires' : 'Our Partner Agencies'}
                            </h1>
                            <p className="text-lg text-purple-100 mb-8 px-4">
                                {language === 'fr'
                                    ? 'Voyagez avec les meilleures compagnies de transport du Cameroun. Fiabilité, sécurité et confort garantis.'
                                    : 'Travel with the best transport companies in Cameroon. Reliability, safety, and comfort guaranteed.'}
                            </p>

                            {/* Search Bar - Well spaced below text */}
                            <div className="relative max-w-xl mx-auto px-4 sm:px-0">
                                <div className="absolute inset-y-0 left-4 sm:left-0 pl-4 flex items-center pointer-events-none">
                                    <Search className="h-5 w-5 text-gray-400" />
                                </div>
                                <Input
                                    placeholder={language === 'fr' ? 'Rechercher une agence ou une ville...' : 'Search for an agency or city...'}
                                    className="pl-12 h-14 bg-white text-gray-900 border-0 rounded-xl shadow-lg focus-visible:ring-4 focus-visible:ring-purple-300/50 text-base"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Agencies Grid Section - Standard top padding instead of negative margin */}
                <div className="container-custom py-12 md:py-16">
                    {loading ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {[...Array(6)].map((_, i) => (
                                <Skeleton key={i} className="h-64 rounded-xl bg-white shadow-sm" />
                            ))}
                        </div>
                    ) : filteredAgencies.length === 0 ? (
                        <Card className="border-dashed border-2 bg-white/50 max-w-2xl mx-auto mt-4">
                            <CardContent className="flex flex-col items-center justify-center py-16 text-center">
                                <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                                    <Search className="h-10 w-10 text-gray-400" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 mb-2">
                                    {language === 'fr' ? 'Aucune agence trouvée.' : 'No agencies found.'}
                                </h3>
                                <p className="text-gray-500">
                                    {language === 'fr'
                                        ? `Nous n'avons trouvé aucune agence correspondant à "${search}".`
                                        : `We couldn't find any agency matching "${search}".`}
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredAgencies.map((agency, index) => {
                                // Alternate theme colors for top borders
                                const isBlueTheme = index % 2 === 0;

                                return (
                                    <FadeIn key={agency.id} delay={index * 0.1}>
                                        <Link href={`/agencies/${agency.slug}`} className="block h-full group">
                                            <Card className="h-full border-gray-200 shadow-sm hover:shadow-xl hover:border-purple-200 transition-all duration-300 transform group-hover:-translate-y-1 overflow-hidden bg-white relative rounded-xl flex flex-col">

                                                {/* Top gradient border */}
                                                <div className={`absolute top-0 left-0 w-full h-1.5 opacity-80 group-hover:opacity-100 transition-opacity duration-300 ${
                                                    isBlueTheme ? 'bg-gradient-to-r from-blue-500 to-blue-400' : 'bg-gradient-to-r from-purple-500 to-purple-400'
                                                }`}></div>

                                                <CardContent className="p-6 flex-1 flex flex-col mt-2">
                                                    <div className="flex items-start gap-4 mb-5">
                                                        {/* Logo / Avatar (No overlapping absolute badges here) */}
                                                        <div className="shrink-0">
                                                            {agency.logo ? (
                                                                <img
                                                                    src={agency.logo}
                                                                    alt={agency.company_name}
                                                                    className="w-16 h-16 rounded-xl object-cover border border-gray-100 shadow-sm"
                                                                />
                                                            ) : (
                                                                <div className={`w-16 h-16 rounded-xl flex items-center justify-center shadow-inner ${
                                                                    isBlueTheme ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
                                                                }`}>
                                                                    <Bus className="h-8 w-8" strokeWidth={1.5} />
                                                                </div>
                                                            )}
                                                        </div>

                                                        {/* Name, Verified Badge & City */}
                                                        <div className="min-w-0 flex-1 pt-1">
                                                            <div className="flex items-center flex-wrap gap-2 mb-1">
                                                                <h3 className="font-bold text-lg text-gray-900 group-hover:text-purple-700 transition-colors truncate max-w-full">
                                                                    {agency.company_name}
                                                                </h3>
                                                                {/* Verified badge placed cleanly next to the name */}
                                                                <span title={language === 'fr' ? 'Partenaire Vérifié' : 'Verified Partner'} className="shrink-0 flex">
                                                                    <CheckCircle className="h-4 w-4 text-green-500" />
                                                                </span>
                                                            </div>

                                                            <div className="flex items-center gap-1.5 text-sm text-gray-500">
                                                                <MapPin className="h-4 w-4 shrink-0 text-gray-400" />
                                                                <span className="truncate font-medium">{agency.city}</span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Description */}
                                                    <p className="text-gray-600 text-sm mb-6 line-clamp-3 leading-relaxed">
                                                        {language === 'fr'
                                                            ? (agency.description_fr || agency.description)
                                                            : (agency.description_en || agency.description || 'No description available.')}
                                                    </p>

                                                    {/* Footer area pushed to bottom */}
                                                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                                                        {agency.buses_count !== undefined ? (
                                                            <Badge variant="secondary" className="bg-gray-100 text-gray-600 font-medium px-3 py-1 hover:bg-gray-200">
                                                                <Bus className="w-3 h-3 mr-1.5 opacity-70" />
                                                                {agency.buses_count} {language === 'fr' ? 'Bus' : 'Buses'}
                                                            </Badge>
                                                        ) : (
                                                            <span className="text-sm text-gray-400 italic">
                                                                {language === 'fr' ? 'Flotte active' : 'Active fleet'}
                                                            </span>
                                                        )}

                                                        <div className={`flex items-center gap-1 text-sm font-bold transition-colors ${
                                                            isBlueTheme ? 'text-blue-600 group-hover:text-blue-700' : 'text-purple-600 group-hover:text-purple-700'
                                                        }`}>
                                                            {language === 'fr' ? 'Voir plus' : 'View more'}
                                                            <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                                                        </div>
                                                    </div>
                                                </CardContent>
                                            </Card>
                                        </Link>
                                    </FadeIn>
                                );
                            })}
                        </div>
                    )}
                </div>
            </main>
            <Footer />
        </div>
    );
}