// app/search/page.tsx

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { schedulesApi, citiesApi, agenciesApi } from '@/lib/api';
import { ScheduleSearchResult, City } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    MapPin,
    Clock,
    Users,
    Bus,
    ArrowRight,
    Calendar,
    Filter,
    ArrowUpDown
} from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { formatCurrency, getBusTypeColor, getAmenityIcon, formatTime } from '@/lib/utils';
import Link from 'next/link';

function SearchResultsContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const { language, t } = useLanguage();

    const [schedules, setSchedules] = useState<ScheduleSearchResult[]>([]);
    const [loading, setLoading] = useState(true);

    const [originCity, setOriginCity] = useState<City | null>(null);
    const [destinationCity, setDestinationCity] = useState<City | null>(null);
    const [agencyName, setAgencyName] = useState<string | null>(null);

    const [sortBy, setSortBy] = useState('departure_time');
    const [sortOrder, setSortOrder] = useState('asc');
    const [busTypeFilter, setBusTypeFilter] = useState<string>('all');

    const originId = searchParams.get('origin');
    const destinationId = searchParams.get('destination');
    const date = searchParams.get('date');
    const agencyId = searchParams.get('agency_id');
    const passengers = searchParams.get('passengers') || '1';

    // Trigger loading state immediately when filters change
    useEffect(() => {
        setLoading(true);
    }, [originId, destinationId, date, passengers, sortBy, sortOrder, busTypeFilter, agencyId]);

    // Main data fetch
    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);

            try {
                // Fetch cities info if it's a route search
                if (originId && destinationId && (!originCity || !destinationCity)) {
                    const [originRes, destRes] = await Promise.all([
                        citiesApi.getById(originId as string),
                        citiesApi.getById(destinationId as string),
                    ]);
                    setOriginCity(originRes.data.data);
                    setDestinationCity(destRes.data.data);
                }

                // Fetch agency name if it's an agency-specific search
                if (agencyId && !agencyName) {
                    const agencyRes = await agenciesApi.getById(agencyId as string);
                    setAgencyName(agencyRes.data.data.company_name);
                }

                // Fetch the schedules (Allows empty parameters for a global search)
                const response = await schedulesApi.search({
                    origin_city_id: originId ? parseInt(originId) : undefined,
                    destination_city_id: destinationId ? parseInt(destinationId) : undefined,
                    departure_date: date || undefined,
                    passengers: parseInt(passengers),
                    sort_by: sortBy,
                    sort_order: sortOrder,
                    bus_type: busTypeFilter !== 'all' ? busTypeFilter : undefined,
                    agency_id: agencyId ? parseInt(agencyId) : undefined,
                });

                setSchedules(response.data.data.schedules || []);
            } catch (error) {
                console.error('Failed to fetch schedules:', error);
                setSchedules([]);
            } finally {
                setTimeout(() => {
                    setLoading(false);
                }, 300);
            }
        };

        fetchData();
    }, [originId, destinationId, date, passengers, sortBy, sortOrder, busTypeFilter, agencyId]);

    const handleSelectSchedule = (scheduleId: number) => {
        router.push(`/schedule/${scheduleId}?passengers=${passengers}`);
    };

    const dateLocale = language === 'fr' ? fr : enUS;
    const formattedDate = date ? format(new Date(date), 'EEEE, d MMMM yyyy', { locale: dateLocale }) : '';

    return (
        <div className="bg-gray-50 min-h-screen">
            {/* Search Summary Header */}
            <div className="bg-purple-700 text-white py-6">
                <div className="container-custom">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                        <div>
                            {originCity && destinationCity ? (
                                <div className="flex items-center gap-3 text-xl font-semibold">
                                    <span>{language === 'fr' ? originCity.name_fr : originCity.name_en}</span>
                                    <ArrowRight className="h-5 w-5" />
                                    <span>{language === 'fr' ? destinationCity.name_fr : destinationCity.name_en}</span>
                                </div>
                            ) : (
                                <div className="text-xl font-semibold">
                                    {language === 'fr' ? 'Tous les voyages disponibles' : 'All Available Trips'}
                                    {agencyName && <span className="text-purple-200"> • {agencyName}</span>}
                                </div>
                            )}
                            <div className="flex items-center gap-4 mt-2 text-purple-100">
                                {formattedDate && (
                                    <div className="flex items-center gap-1">
                                        <Calendar className="h-4 w-4" />
                                        <span>{formattedDate}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-1">
                                    <Users className="h-4 w-4" />
                                    <span>{passengers} {language === 'fr' ? 'passager(s)' : 'passenger(s)'}</span>
                                </div>
                            </div>
                        </div>
                        <Button variant="secondary" className="bg-white text-purple-700 hover:bg-gray-100" asChild>
                            <Link href="/">
                                {language === 'fr' ? 'Nouvelle recherche' : 'New Search'}
                            </Link>
                        </Button>
                    </div>
                </div>
            </div>

            {/* Filters & Results */}
            <div className="container-custom py-6">
                {/* Filters Bar */}
                <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Filter className="h-5 w-5 text-gray-500" />
                            <span className="font-medium">
                                {loading ? '...' : `${schedules.length} ${language === 'fr' ? 'résultats' : 'results'}`}
                            </span>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <Select value={busTypeFilter} onValueChange={setBusTypeFilter}>
                                <SelectTrigger className="w-[140px]">
                                    <SelectValue placeholder={language === 'fr' ? 'Type de bus' : 'Bus Type'} />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">{language === 'fr' ? 'Tous' : 'All'}</SelectItem>
                                    <SelectItem value="Classic">Classic</SelectItem>
                                    <SelectItem value="VIP">VIP</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select value={sortBy} onValueChange={setSortBy}>
                                <SelectTrigger className="w-[180px]">
                                    <ArrowUpDown className="h-4 w-4 mr-2" />
                                    <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="departure_time">
                                        {language === 'fr' ? 'Heure de départ' : 'Departure Time'}
                                    </SelectItem>
                                    <SelectItem value="price">
                                        {language === 'fr' ? 'Prix' : 'Price'}
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {/* Results */}
                {loading ? (
                    <div className="space-y-4">
                        {[...Array(5)].map((_, i) => (
                            <Skeleton key={i} className="h-40 w-full rounded-xl" />
                        ))}
                    </div>
                ) : schedules.length === 0 ? (
                    <Card className="border-dashed border-2 bg-gray-50/50">
                        <CardContent className="py-16 text-center flex flex-col items-center">
                            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6">
                                <Bus className="h-10 w-10 text-gray-400" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">
                                {language === 'fr' ? 'Aucun bus trouvé' : 'No buses found'}
                            </h3>
                            <p className="text-gray-500 mb-8 max-w-sm">
                                {language === 'fr'
                                    ? 'Essayez de modifier vos critères de recherche ou de choisir une autre date.'
                                    : 'Try modifying your search criteria or choosing a different date.'}
                            </p>
                            <Button asChild size="lg">
                                <Link href="/">
                                    {language === 'fr' ? 'Nouvelle recherche' : 'New Search'}
                                </Link>
                            </Button>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {schedules.map((schedule) => (
                            <Card key={schedule.id} className="overflow-hidden hover:shadow-lg transition-shadow border-gray-200">
                                <CardContent className="p-0">
                                    <div className="flex flex-col lg:flex-row">
                                        {/* Main Info */}
                                        <div className="flex-1 p-6">
                                            <div className="flex items-start justify-between mb-6">
                                                {/* Agency Info */}
                                                <div className="flex items-center gap-4">
                                                    {schedule.agency.logo ? (
                                                        <img
                                                            src={schedule.agency.logo}
                                                            alt={schedule.agency.name}
                                                            className="w-12 h-12 rounded-lg object-cover border"
                                                        />
                                                    ) : (
                                                        <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                                                            <Bus className="h-6 w-6 text-purple-600" />
                                                        </div>
                                                    )}
                                                    <div>
                                                        <h3 className="font-bold text-lg text-gray-900">{schedule.agency.name}</h3>
                                                        <Badge className={`mt-1 ${getBusTypeColor(schedule.bus_type)}`}>
                                                            {schedule.bus_type}
                                                        </Badge>
                                                    </div>
                                                </div>

                                                {/* Date Badge (Useful for generic searches) */}
                                                <div className="text-right">
                                                    <div className="text-sm font-medium text-gray-900">
                                                        {format(new Date(schedule.departure_date), 'MMM d, yyyy', { locale: dateLocale })}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Time & Route Visualizer */}
                                            <div className="flex items-center gap-6 mb-6">
                                                <div className="text-center w-24">
                                                    <div className="text-2xl font-bold text-gray-900">
                                                        {formatTime(schedule.departure_time)}
                                                    </div>
                                                    <div className="text-sm font-medium text-gray-500 mt-1">{schedule.origin.name}</div>
                                                </div>

                                                <div className="flex-1 flex flex-col items-center justify-center relative px-2">
                                                    <div className="text-xs font-medium text-gray-400 mb-2 flex items-center gap-1 bg-white px-2 z-10">
                                                        <Clock className="h-3 w-3" />
                                                        {schedule.duration}
                                                    </div>
                                                    <div className="w-full h-px bg-gray-300 absolute top-1/2 mt-1"></div>
                                                    <div className="w-2 h-2 rounded-full bg-gray-400 absolute left-0 top-1/2 mt-1 -translate-y-1/2"></div>
                                                    <div className="w-2 h-2 rounded-full bg-purple-600 absolute right-0 top-1/2 mt-1 -translate-y-1/2"></div>
                                                </div>

                                                <div className="text-center w-24">
                                                    <div className="text-2xl font-bold text-gray-900">
                                                        {formatTime(schedule.arrival_time)}
                                                    </div>
                                                    <div className="text-sm font-medium text-gray-500 mt-1">{schedule.destination.name}</div>
                                                </div>
                                            </div>

                                            {/* Amenities */}
                                            <div className="flex flex-wrap gap-2">
                                                {schedule.amenities.map((amenity) => (
                                                    <span
                                                        key={amenity.key}
                                                        className="inline-flex items-center gap-1.5 text-xs font-medium bg-gray-100 text-gray-600 px-2.5 py-1 rounded-md"
                                                    >
                                                        <span>{getAmenityIcon(amenity.key)}</span>
                                                        {language === 'fr' ? amenity.name_fr : amenity.name_en}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Price & Book */}
                                        <div className="lg:w-72 bg-gray-50 p-6 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-gray-100">
                                            <div className="text-center lg:text-right mb-6">
                                                <div className="text-sm font-medium text-gray-500 mb-1 uppercase tracking-wide">
                                                    {language === 'fr' ? 'À partir de' : 'From'}
                                                </div>
                                                <div className="text-3xl font-bold text-purple-700">
                                                    {schedule.formatted_price}
                                                </div>
                                                <div className="text-sm text-gray-500 mt-1">
                                                    {language === 'fr' ? 'par personne' : 'per person'}
                                                </div>
                                            </div>

                                            <div className="space-y-3">
                                                <div className="flex items-center justify-center lg:justify-end gap-1.5 text-sm font-medium text-gray-600">
                                                    <Users className="h-4 w-4" />
                                                    <span className={schedule.available_seats < 5 ? "text-orange-600" : ""}>
                                                        {schedule.available_seats} {language === 'fr' ? 'places disponibles' : 'seats available'}
                                                    </span>
                                                </div>
                                                <Button
                                                    size="lg"
                                                    className="w-full font-bold text-base"
                                                    onClick={() => handleSelectSchedule(schedule.id)}
                                                    disabled={!schedule.is_bookable}
                                                    variant={schedule.is_bookable ? "default" : "secondary"}
                                                >
                                                    {schedule.is_bookable
                                                        ? (language === 'fr' ? 'Sélectionner' : 'Select')
                                                        : (language === 'fr' ? 'Complet' : 'Full')}
                                                </Button>
                                            </div>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default function SearchPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
                <Suspense fallback={
                    <div className="container-custom py-12">
                        <Skeleton className="h-20 w-full mb-6 rounded-xl" />
                        <div className="space-y-4">
                            {[...Array(3)].map((_, i) => (
                                <Skeleton key={i} className="h-48 w-full rounded-xl" />
                            ))}
                        </div>
                    </div>
                }>
                    <SearchResultsContent />
                </Suspense>
            </main>
            <Footer />
        </div>
    );
}