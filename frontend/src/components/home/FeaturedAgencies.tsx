// components/home/FeaturedAgencies.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/contexts/LanguageContext';
import { agenciesApi } from '@/lib/api';
import { Agency } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Bus, MapPin, CheckCircle, ArrowRight, Star } from 'lucide-react';

export function FeaturedAgencies() {
    const { language } = useLanguage();
    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAgencies = async () => {
            try {
                const response = await agenciesApi.getAll({ paginate: false });
                setAgencies(response.data.data.slice(0, 4));
            } catch (error) {
                console.error('Failed to fetch agencies:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchAgencies();
    }, []);

    if (loading) {
        return (
            <section className="py-20 bg-white">
                <div className="container-custom">
                    <div className="flex justify-between items-end mb-10">
                        <Skeleton className="h-10 w-64" />
                        <Skeleton className="h-10 w-32" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                        {[...Array(4)].map((_, i) => (
                            <Skeleton key={i} className="h-48 rounded-2xl" />
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (agencies.length === 0) {
        return null; // Hide section if no agencies exist yet
    }

    return (
        <section className="py-20 bg-white relative overflow-hidden">
            {/* Subtle Gradient Overlay */}
            <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-transparent to-blue-50/30 pointer-events-none"></div>

            <div className="container-custom relative z-10">
                <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4 mb-10">
                    <div className="max-w-2xl">
                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 mb-4 px-3 py-1 uppercase tracking-widest text-xs font-bold inline-flex items-center gap-1.5">
                            <Star className="h-3.5 w-3.5 fill-current" />
                            {language === 'fr' ? 'Partenaires de Confiance' : 'Trusted Partners'}
                        </Badge>
                        <h2 className="text-4xl font-extrabold text-gray-900 tracking-tight">
                            {language === 'fr' ? 'Nos Agences Partenaires' : 'Our Partner Agencies'}
                        </h2>
                    </div>

                    <Button variant="outline" className="group border-gray-300 hover:border-purple-600 hover:text-purple-700 transition-all shrink-0" asChild>
                        <Link href="/agencies" className="flex items-center gap-2">
                            {language === 'fr' ? 'Voir toutes les agences' : 'View All Agencies'}
                            <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-8">
                    {agencies.map((agency, index) => (
                        <Link key={agency.id} href={`/agencies/${agency.slug}`} className="block group h-full">
                            <Card className="h-full border-gray-100 shadow-sm hover:shadow-xl hover:border-purple-200 transition-all duration-300 transform group-hover:-translate-y-1 overflow-hidden bg-white relative">

                                {/* Top colored accent border */}
                                <div className={`absolute top-0 left-0 w-full h-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ${
                                    index % 2 === 0 ? 'bg-blue-600' : 'bg-purple-600'
                                }`}></div>

                                <CardContent className="p-6 h-full flex flex-col">
                                    <div className="flex items-center gap-4 mb-6">
                                        <div className="relative shrink-0">
                                            {agency.logo ? (
                                                <Image
                                                    src={agency.logo}
                                                    alt={agency.company_name}
                                                    width={60}
                                                    height={60}
                                                    className="rounded-xl object-cover border-2 border-gray-50 shadow-sm"
                                                />
                                            ) : (
                                                <div className={`w-[60px] h-[60px] rounded-xl flex items-center justify-center shadow-inner ${
                                                    index % 2 === 0 ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'
                                                }`}>
                                                    <Bus className="h-8 w-8" strokeWidth={1.5} />
                                                </div>
                                            )}

                                            {/* Small verified badge absolute positioned on the logo */}
                                            <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                                                <CheckCircle className="h-5 w-5 text-green-500 fill-green-50" />
                                            </div>
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <h3 className="font-bold text-lg text-gray-900 truncate group-hover:text-purple-700 transition-colors">
                                                {agency.company_name}
                                            </h3>
                                            <div className="flex items-center gap-1.5 text-sm text-gray-500 mt-1">
                                                <MapPin className="h-3.5 w-3.5 shrink-0" />
                                                <span className="truncate">{agency.city}</span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Footer area of card pushed to bottom */}
                                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                                        {agency.buses_count !== undefined ? (
                                            <span className="text-sm font-medium text-gray-600 bg-gray-50 px-3 py-1 rounded-full">
                                                {agency.buses_count} {language === 'fr' ? 'bus' : 'buses'}
                                            </span>
                                        ) : (
                                            <span className="text-sm text-gray-400 italic">
                                                {language === 'fr' ? 'Flotte active' : 'Active fleet'}
                                            </span>
                                        )}

                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                                            index % 2 === 0 ? 'bg-blue-50 group-hover:bg-blue-600 group-hover:text-white text-blue-600' : 'bg-purple-50 group-hover:bg-purple-600 group-hover:text-white text-purple-600'
                                        }`}>
                                            <ArrowRight className="h-4 w-4" />
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}