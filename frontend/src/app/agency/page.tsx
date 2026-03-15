// app/agency/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { agenciesApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Bus, Calendar, DollarSign, Users, MapPin, Clock } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { AgencyStatistics, Schedule } from '@/types';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { formatCurrency, formatTime } from '@/lib/utils';

export default function AgencyDashboard() {
    const { user } = useAuth();
    const { language, t } = useLanguage();

    const [stats, setStats] = useState<AgencyStatistics | null>(null);
    const [upcomingSchedules, setUpcomingSchedules] = useState<Schedule[]>([]); // Renamed for clarity
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const response = await agenciesApi.getDashboard();
                setStats(response.data.data.statistics);
                // Backend key is still 'today_schedules' but it contains upcoming trips
                setUpcomingSchedules(response.data.data.today_schedules || []);
            } catch (error) {
                console.error('Failed to fetch dashboard:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboard();
    }, []);

    const dateLocale = language === 'fr' ? fr : enUS;

    // Safe access helper
    const getRouteName = (schedule: Schedule) => {
        // Handle both snake_case (from raw JSON) and camelCase (from types)
        const route = schedule.route as any;
        const origin = route?.origin?.name_en || route?.originCity?.name_en || route?.origin_city?.name_en || 'Unknown';
        const dest = route?.destination?.name_en || route?.destinationCity?.name_en || route?.destination_city?.name_en || 'Unknown';
        return `${origin} → ${dest}`;
    };

    const cards = [
        {
            title: language === 'fr' ? 'Bus' : 'Buses',
            value: stats?.total_buses || 0,
            icon: Bus,
            color: 'text-blue-600',
            bg: 'bg-blue-100',
            link: '/agency/buses'
        },
        {
            title: language === 'fr' ? 'Horaires' : 'Schedules',
            value: stats?.total_schedules || 0,
            icon: Calendar,
            color: 'text-green-600',
            bg: 'bg-green-100',
            link: '/agency/schedules'
        },
        {
            title: language === 'fr' ? 'Réservations' : 'Bookings',
            value: stats?.total_bookings || 0,
            icon: Users,
            color: 'text-purple-600',
            bg: 'bg-purple-100',
            link: '/agency/bookings'
        },
        {
            title: language === 'fr' ? 'Revenus' : 'Revenue',
            value: stats?.total_revenue ? `${stats.total_revenue.toLocaleString()} XAF` : '0 XAF',
            icon: DollarSign,
            color: 'text-yellow-600',
            bg: 'bg-yellow-100',
            link: '/agency/revenue'
        },
        {
            title: language === 'fr' ? 'Guichets / Agences' : 'Branches',
            value: language === 'fr' ? 'Gérer' : 'Manage', // Replaced the count with a word
            icon: MapPin,
            color: 'text-orange-600',
            bg: 'bg-orange-100',
            link: '/agency/terminals'
        }
    ];

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50">
                <div className="container-custom py-8">
                    <div className="flex justify-between items-center mb-8">
                        <h1 className="text-3xl font-bold">
                            {language === 'fr' ? 'Tableau de bord Agence' : 'Agency Dashboard'}
                        </h1>
                        <Button asChild>
                            <Link href="/agency/schedules/new">
                                {language === 'fr' ? 'Ajouter un horaire' : 'Add Schedule'}
                            </Link>
                        </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                        {loading ? (
                            [...Array(4)].map((_, i) => (
                                <Skeleton key={i} className="h-32 rounded-xl" />
                            ))
                        ) : (
                            cards.map((card, index) => (
                                <Link key={index} href={card.link} className="block h-full">
                                    <Card className="hover:shadow-lg transition-shadow cursor-pointer h-full">
                                        <CardContent className="p-6 flex items-center justify-between">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 mb-1">{card.title}</p>
                                                <h3 className="text-2xl font-bold">{card.value}</h3>
                                            </div>
                                            <div className={`p-3 rounded-full ${card.bg}`}>
                                                <card.icon className={`h-6 w-6 ${card.color}`} />
                                            </div>
                                        </CardContent>
                                    </Card>
                                </Link>
                            ))
                        )}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle>{language === 'fr' ? 'Réservations Récentes' : 'Recent Bookings'}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-gray-500 text-center py-8">
                                    {language === 'fr' ? 'Aucune réservation récente' : 'No recent bookings'}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Upcoming Schedules List */}
                        <Card className="h-full">
                            <CardHeader>
                                <CardTitle>{language === 'fr' ? 'Prochains Voyages' : 'Upcoming Schedules'}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                {loading ? (
                                    <div className="space-y-4">
                                        <Skeleton className="h-16 w-full" />
                                        <Skeleton className="h-16 w-full" />
                                    </div>
                                ) : upcomingSchedules.length === 0 ? (
                                    <p className="text-gray-500 text-center py-8">
                                        {language === 'fr' ? 'Aucun voyage prévu' : 'No upcoming schedules'}
                                    </p>
                                ) : (
                                    <div className="space-y-4">
                                        {upcomingSchedules.map((schedule) => (
                                            <div key={schedule.id} className="flex items-center justify-between border-b pb-4 last:border-0 last:pb-0">
                                                <div>
                                                    <div className="flex items-center gap-2 font-medium">
                                                        <Calendar className="h-4 w-4 text-gray-500" />
                                                        {schedule.departure_date ? format(new Date(schedule.departure_date), 'dd/MM', { locale: dateLocale }) : ''}
                                                        <span className="text-gray-300">|</span>
                                                        <Clock className="h-4 w-4 text-gray-500" />
                                                        {schedule.departure_time ? formatTime(schedule.departure_time) : 'N/A'}
                                                    </div>
                                                    <div className="text-sm text-gray-500 mt-1 flex items-center gap-1">
                                                        <MapPin className="h-3 w-3" />
                                                        {getRouteName(schedule)}
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <div className="font-bold text-primary">
                                                        {formatCurrency(schedule.base_price || 0)}
                                                    </div>
                                                    <div className="text-xs text-gray-500">
                                                        {schedule.bus?.bus_number}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}