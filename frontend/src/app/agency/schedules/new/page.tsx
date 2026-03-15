// app/agency/schedules/new/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { busesApi, routesApi, agencySchedulesApi } from '@/lib/api';
import { Bus, Route } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ArrowLeft, Loader2, Calendar as CalendarIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function AddSchedulePage() {
    const { language } = useLanguage();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [fetchingData, setFetchingData] = useState(true);

    const [buses, setBuses] = useState<Bus[]>([]);
    const [routes, setRoutes] = useState<Route[]>([]);

    const [formData, setFormData] = useState({
        bus_id: '',
        route_id: '',
        departure_date: '',
        departure_time: '06:00',
        arrival_time: '12:00',
        base_price: '',
        vip_price: '',
    });

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [busesRes, routesRes] = await Promise.all([
                    busesApi.getAll(),
                    routesApi.getAll() // You might want to filter routes relevant to the agency
                ]);
                setBuses(busesRes.data.data.filter((b: Bus) => b.status === 'active'));
                setRoutes(routesRes.data.data);
            } catch (error) {
                console.error('Failed to fetch data:', error);
                toast.error('Failed to load form data');
            } finally {
                setFetchingData(false);
            }
        };

        fetchData();
    }, []);

    const handleChange = (field: string, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await agencySchedulesApi.create({
                ...formData,
                bus_id: parseInt(formData.bus_id),
                route_id: parseInt(formData.route_id),
                base_price: parseFloat(formData.base_price),
                vip_price: formData.vip_price ? parseFloat(formData.vip_price) : null,
            });
            toast.success('Schedule created successfully');
            router.push('/agency/schedules');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to create schedule');
        } finally {
            setLoading(false);
        }
    };

    if (fetchingData) {
        return (
            <div className="min-h-screen flex flex-col">
                <Header />
                <main className="flex-1 container-custom py-12 flex justify-center">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </main>
                <Footer />
            </div>
        );
    }

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50">
                <div className="container-custom py-8">
                    <Button variant="ghost" asChild className="mb-4 pl-0 hover:bg-transparent">
                        <Link href="/agency/schedules" className="flex items-center gap-2">
                            <ArrowLeft className="h-4 w-4" />
                            {language === 'fr' ? 'Retour' : 'Back'}
                        </Link>
                    </Button>

                    <Card className="max-w-2xl mx-auto">
                        <CardHeader>
                            <CardTitle>
                                {language === 'fr' ? 'Planifier un voyage' : 'Schedule a Trip'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="space-y-2">
                                    <Label>Select Bus *</Label>
                                    <Select
                                        value={formData.bus_id}
                                        onValueChange={(val) => handleChange('bus_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a bus" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {buses.map((bus) => (
                                                <SelectItem key={bus.id} value={bus.id.toString()}>
                                                    {bus.bus_number} ({bus.bus_type} - {bus.total_seats} seats)
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="space-y-2">
                                    <Label>Select Route *</Label>
                                    <Select
                                        value={formData.route_id}
                                        onValueChange={(val) => handleChange('route_id', val)}
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Select a route" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {routes.map((route) => (
                                                <SelectItem key={route.id} value={route.id.toString()}>
                                                    {language === 'fr'
                                                        ? `${route.origin?.name_fr || route.originCity?.name_fr} → ${route.destination?.name_fr || route.destinationCity?.name_fr}`
                                                        : `${route.origin?.name_en || route.originCity?.name_en} → ${route.destination?.name_en || route.destinationCity?.name_en}`
                                                    }
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Date *</Label>
                                        <Input
                                            type="date"
                                            value={formData.departure_date}
                                            onChange={(e) => handleChange('departure_date', e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Departure Time *</Label>
                                        <Input
                                            type="time"
                                            value={formData.departure_time}
                                            onChange={(e) => handleChange('departure_time', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Arrival Time (Est.) *</Label>
                                        <Input
                                            type="time"
                                            value={formData.arrival_time}
                                            onChange={(e) => handleChange('arrival_time', e.target.value)}
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Base Price (XAF) *</Label>
                                        <Input
                                            type="number"
                                            value={formData.base_price}
                                            onChange={(e) => handleChange('base_price', e.target.value)}
                                            placeholder="25"
                                            min="10"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>VIP Price (Optional)</Label>
                                        <Input
                                            type="number"
                                            value={formData.vip_price}
                                            onChange={(e) => handleChange('vip_price', e.target.value)}
                                            placeholder="40"
                                            min="10"
                                        />
                                    </div>
                                </div>

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? <Loader2 className="animate-spin" /> : (language === 'fr' ? 'Créer l\'horaire' : 'Create Schedule')}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}