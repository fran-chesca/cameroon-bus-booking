// components/home/PopularRoutes.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/contexts/LanguageContext';
import { routesApi } from '@/lib/api';
import { Route } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowRight, Clock, MapPin, TrendingUp } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';

export function PopularRoutes() {
    const { language, t } = useLanguage();
    const [routes, setRoutes] = useState<Route[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchRoutes = async () => {
            try {
                const response = await routesApi.getPopular();
                setRoutes(response.data.data?.slice(0, 6) || []);
            } catch (error) {
                console.error('Failed to fetch routes:', error);
                setRoutes([]);
            } finally {
                setLoading(false);
            }
        };

        fetchRoutes();
    }, []);

    // Helper function to get origin city name safely
    const getOriginName = (route: Route): string => {
        const origin = route.origin || route.originCity;
        return language === 'fr'
            ? (origin?.name_fr || 'Unknown')
            : (origin?.name_en || 'Unknown');
    };

    // Helper function to get destination city name safely
    const getDestinationName = (route: Route): string => {
        const dest = route.destination || route.destinationCity;
        return language === 'fr'
            ? (dest?.name_fr || 'Unknown')
            : (dest?.name_en || 'Unknown');
    };

    if (loading) {
        return (
            <section className="py-20 bg-gray-50/50">
                <div className="container-custom">
                    <div className="text-center mb-12">
                        <Skeleton className="h-10 w-64 mx-auto mb-4" />
                        <Skeleton className="h-5 w-96 mx-auto" />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(6)].map((_, i) => (
                            <Skeleton key={i} className="h-40 rounded-2xl" />
                        ))}
                    </div>
                </div>
            </section>
        );
    }

    if (routes.length === 0) {
        return null; // Silently hide if no popular routes exist yet
    }

    return (
        <section className="py-20 bg-gray-50/50 relative overflow-hidden">
            {/* Subtle background decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                <div className="absolute -top-24 -left-24 w-96 h-96 bg-purple-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
                <div className="absolute top-48 -right-24 w-96 h-96 bg-blue-100 rounded-full mix-blend-multiply filter blur-3xl opacity-50"></div>
            </div>

            <div className="container-custom relative z-10">
                <div className="text-center mb-12">
                    <Badge variant="secondary" className="bg-purple-100 text-purple-700 mb-4 px-3 py-1 uppercase tracking-widest text-xs font-bold flex items-center inline-flex gap-1.5">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {language === 'fr' ? 'Très Demandé' : 'Highly Demanded'}
                    </Badge>
                    <h2 className="text-4xl font-extrabold text-gray-900 mb-4 tracking-tight">
                        {t('home.popular_routes')}
                    </h2>
                    <p className="text-gray-600 max-w-2xl mx-auto text-lg">
                        {language === 'fr'
                            ? 'Découvrez les trajets les plus populaires réservés par nos voyageurs cette semaine.'
                            : 'Discover the most popular journeys booked by our travelers this week.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {routes.map((route, index) => (
                        <Link
                            key={route.id}
                            href={`/search?origin=${route.origin_city_id}&destination=${route.destination_city_id}&date=${new Date().toISOString().split('T')[0]}`}
                            className="group block h-full"
                        >
                            <Card className="h-full border-none shadow-md hover:shadow-2xl transition-all duration-300 transform group-hover:-translate-y-2 overflow-hidden bg-white">
                                <CardContent className="p-0">
                                    {/* Top colored bar based on index to alternate blue/purple */}
                                    <div className={`h-2 w-full ${index % 2 === 0 ? 'bg-gradient-to-r from-blue-600 to-blue-400' : 'bg-gradient-to-r from-purple-600 to-purple-400'}`}></div>

                                    <div className="p-6">
                                        <div className="flex items-center justify-between mb-8 relative">
                                            {/* Origin */}
                                            <div className="text-center z-10 w-2/5">
                                                <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center mb-3 shadow-inner ${index % 2 === 0 ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                                                    <MapPin className="h-5 w-5" />
                                                </div>
                                                <span className="font-bold text-gray-900 block truncate" title={getOriginName(route)}>
                                                    {getOriginName(route)}
                                                </span>
                                            </div>

                                            {/* Connecting Line & Arrow */}
                                            <div className="absolute left-1/2 top-5 -translate-x-1/2 -translate-y-1/2 w-1/4 h-[2px] bg-gray-200">
                                                <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-white border-2 flex items-center justify-center ${index % 2 === 0 ? 'border-blue-200 text-blue-500' : 'border-purple-200 text-purple-500'}`}>
                                                    <ArrowRight className="h-3 w-3" />
                                                </div>
                                            </div>

                                            {/* Destination */}
                                            <div className="text-center z-10 w-2/5">
                                                <div className={`mx-auto w-10 h-10 rounded-full flex items-center justify-center mb-3 shadow-inner ${index % 2 === 0 ? 'bg-blue-50 text-blue-600' : 'bg-purple-50 text-purple-600'}`}>
                                                    <MapPin className="h-5 w-5" />
                                                </div>
                                                <span className="font-bold text-gray-900 block truncate" title={getDestinationName(route)}>
                                                    {getDestinationName(route)}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Bottom Footer info */}
                                        <div className="pt-4 mt-2 border-t border-gray-100 flex items-center justify-between text-sm">
                                            <div className="flex items-center gap-1.5 text-gray-600 font-medium">
                                                <Clock className="h-4 w-4 text-gray-400" />
                                                <span>{route.formatted_duration || 'N/A'}</span>
                                            </div>
                                            <div className="font-semibold text-gray-900 bg-gray-100 px-3 py-1 rounded-full">
                                                {route.distance_km ? `${route.distance_km} km` : 'N/A'}
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        </Link>
                    ))}
                </div>

                <div className="text-center mt-12">
                    <Link href="/search" className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-gray-900 hover:bg-gray-800 transition-colors shadow-sm">
                        {language === 'fr' ? 'Rechercher d\'autres trajets' : 'Search more routes'}
                    </Link>
                </div>
            </div>
        </section>
    );
}