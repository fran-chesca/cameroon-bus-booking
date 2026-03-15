// app/agency/buses/new/page.tsx

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { busesApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Loader2, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function AddBusPage() {
    const { language } = useLanguage();
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    const [formData, setFormData] = useState({
        bus_number: '',
        plate_number: '',
        brand: '',
        model: '',
        year: new Date().getFullYear().toString(),
        bus_type: 'Standard',
        total_seats: '60',
        seats_per_row: '4',
        has_ac: false,
        has_wifi: false,
        has_tv: false,
        has_usb_charging: false,
        has_refreshments: false,
        has_toilet: false,
        has_legroom: false,
    });

    const handleChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            await busesApi.create({
                ...formData,
                total_seats: parseInt(formData.total_seats),
                seats_per_row: parseInt(formData.seats_per_row),
                year: parseInt(formData.year),
            });
            toast.success(language === 'fr' ? 'Bus ajouté avec succès' : 'Bus added successfully');
            router.push('/agency/buses');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to add bus');
        } finally {
            setLoading(false);
        }
    };

    const amenities = [
        { id: 'has_ac', label: 'Air Conditioning' },
        { id: 'has_wifi', label: 'WiFi' },
        { id: 'has_tv', label: 'TV' },
        { id: 'has_usb_charging', label: 'USB Charging' },
        { id: 'has_refreshments', label: 'Refreshments' },
        { id: 'has_toilet', label: 'Toilet' },
        { id: 'has_legroom', label: 'Extra Legroom' },
    ];

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50">
                <div className="container-custom py-8">
                    <Button variant="ghost" asChild className="mb-4 pl-0 hover:bg-transparent">
                        <Link href="/agency/buses" className="flex items-center gap-2">
                            <ArrowLeft className="h-4 w-4" />
                            {language === 'fr' ? 'Retour' : 'Back'}
                        </Link>
                    </Button>

                    <Card className="max-w-3xl mx-auto">
                        <CardHeader>
                            <CardTitle>
                                {language === 'fr' ? 'Ajouter un Bus' : 'Add New Bus'}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Bus Details */}
                                    <div className="space-y-2">
                                        <Label>Bus Number *</Label>
                                        <Input
                                            value={formData.bus_number}
                                            onChange={(e) => handleChange('bus_number', e.target.value)}
                                            placeholder="BUS-001"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Plate Number *</Label>
                                        <Input
                                            value={formData.plate_number}
                                            onChange={(e) => handleChange('plate_number', e.target.value)}
                                            placeholder="LT-123-AB"
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Brand</Label>
                                        <Input
                                            value={formData.brand}
                                            onChange={(e) => handleChange('brand', e.target.value)}
                                            placeholder="Toyota"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Model</Label>
                                        <Input
                                            value={formData.model}
                                            onChange={(e) => handleChange('model', e.target.value)}
                                            placeholder="Coaster"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Year</Label>
                                        <Input
                                            type="number"
                                            value={formData.year}
                                            onChange={(e) => handleChange('year', e.target.value)}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Type *</Label>
                                        <Select
                                            value={formData.bus_type}
                                            onValueChange={(val) => handleChange('bus_type', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="Standard">Standard</SelectItem>
                                                <SelectItem value="Classic">Classic</SelectItem>
                                                <SelectItem value="VIP">VIP</SelectItem>
                                                <SelectItem value="VVIP">VVIP</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Total Seats *</Label>
                                        <Input
                                            type="number"
                                            value={formData.total_seats}
                                            onChange={(e) => handleChange('total_seats', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Seats Per Row *</Label>
                                        <Select
                                            value={formData.seats_per_row}
                                            onValueChange={(val) => handleChange('seats_per_row', val)}
                                        >
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="3">3 (VIP)</SelectItem>
                                                <SelectItem value="4">4 (Standard)</SelectItem>
                                                <SelectItem value="5">5 (Economy)</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <Label>Amenities</Label>
                                    <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                        {amenities.map((item) => (
                                            <div key={item.id} className="flex items-center space-x-2">
                                                <Checkbox
                                                    id={item.id}
                                                    checked={formData[item.id as keyof typeof formData] as boolean}
                                                    onCheckedChange={(checked) => handleChange(item.id, checked)}
                                                />
                                                <Label htmlFor={item.id}>{item.label}</Label>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <Button type="submit" className="w-full" disabled={loading}>
                                    {loading ? <Loader2 className="animate-spin" /> : (language === 'fr' ? 'Enregistrer' : 'Save Bus')}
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