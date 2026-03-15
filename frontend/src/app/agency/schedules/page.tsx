// app/agency/schedules/page.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { agencySchedulesApi } from '@/lib/api';
import { Schedule } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Plus, MoreHorizontal, Edit, Trash2, Users, Calendar, MapPin, ArrowRight } from 'lucide-react';
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { formatCurrency, getStatusColor } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ManageSchedulesPage() {
    const { language, t } = useLanguage();
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchSchedules();
    }, []);

    const fetchSchedules = async () => {
        try {
            const response = await agencySchedulesApi.getAll({ upcoming: true });
            console.log('Schedules Data:', response.data.data); // <--- DEBUG LOG
            setSchedules(response.data.data);
        } catch (error) {
            console.error('Failed to fetch schedules:', error);
            toast.error(language === 'fr' ? 'Erreur de chargement' : 'Failed to load schedules');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = async (id: number) => {
        if (!confirm('Cancel this schedule? This will refund all bookings.')) return;
        try {
            await agencySchedulesApi.cancel(id, 'Agency cancelled');
            toast.success('Schedule cancelled');
            fetchSchedules();
        } catch (error) {
            toast.error('Failed to cancel schedule');
        }
    };

    const dateLocale = language === 'fr' ? fr : enUS;

    // Helper functions for safe city name access
    const getOriginName = (schedule: Schedule) => {
        // Handle all possible casing
        const route = schedule.route as any; // Cast to any to allow checking snake_case
        const origin = route?.origin || route?.originCity || route?.origin_city;

        if (!origin) return 'Unknown';

        return language === 'fr'
            ? (origin.name_fr || origin.name)
            : (origin.name_en || origin.name);
    };

    const getDestinationName = (schedule: Schedule) => {
        const route = schedule.route as any;
        const dest = route?.destination || route?.destinationCity || route?.destination_city;

        if (!dest) return 'Unknown';

        return language === 'fr'
            ? (dest.name_fr || dest.name)
            : (dest.name_en || dest.name);
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50">
                <div className="container-custom py-8">
                    <div className="flex justify-between items-center mb-6">
                        <h1 className="text-2xl font-bold">
                            {language === 'fr' ? 'Gestion des Horaires' : 'Manage Schedules'}
                        </h1>
                        <Button asChild>
                            <Link href="/agency/schedules/new">
                                <Plus className="mr-2 h-4 w-4" />
                                {language === 'fr' ? 'Planifier un voyage' : 'Schedule Trip'}
                            </Link>
                        </Button>
                    </div>

                    <Card>
                        <CardContent className="p-0">
                            {loading ? (
                                <div className="p-4 space-y-4">
                                    {[...Array(5)].map((_, i) => (
                                        <Skeleton key={i} className="h-12 w-full" />
                                    ))}
                                </div>
                            ) : schedules.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-gray-500 mb-4">No upcoming schedules</p>
                                    <Button variant="outline" asChild>
                                        <Link href="/agency/schedules/new">Create One</Link>
                                    </Button>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date & Time</TableHead>
                                            <TableHead>Route</TableHead>
                                            <TableHead>Bus</TableHead>
                                            <TableHead>Price</TableHead>
                                            <TableHead>Booked</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {schedules.map((schedule) => (
                                            <TableRow key={schedule.id}>
                                                <TableCell>
                                                    <div className="flex flex-col">
                                                        <span className="font-medium">
                                                            {schedule.departure_date
                                                                ? format(new Date(schedule.departure_date), 'dd MMM yyyy', { locale: dateLocale })
                                                                : 'N/A'}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            {schedule.departure_time || '--:--'}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1 text-sm">
                                                        {getOriginName(schedule)}
                                                        <ArrowRight className="h-3 w-3" />
                                                        {getDestinationName(schedule)}
                                                    </div>
                                                </TableCell>
                                                <TableCell>{schedule.bus?.bus_number || 'N/A'}</TableCell>
                                                <TableCell>{formatCurrency(schedule.base_price || 0)}</TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-1">
                                                        <Users className="h-3 w-3 text-gray-400" />
                                                        {(schedule.total_seats || 0) - (schedule.available_seats || 0)} / {schedule.total_seats || 0}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    <Badge className={getStatusColor(schedule.status)}>
                                                        {schedule.status}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/agency/schedules/${schedule.id}/bookings`}>
                                                                    <Users className="mr-2 h-4 w-4" />
                                                                    View Bookings
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/agency/schedules/${schedule.id}/edit`}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    Edit
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            {schedule.status === 'scheduled' && (
                                                                <DropdownMenuItem
                                                                    onClick={() => handleCancel(schedule.id)}
                                                                    className="text-red-600"
                                                                >
                                                                    <Trash2 className="mr-2 h-4 w-4" />
                                                                    Cancel
                                                                </DropdownMenuItem>
                                                            )}
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}