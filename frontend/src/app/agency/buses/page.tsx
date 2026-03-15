// app/agency/buses/page.tsx

'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import { busesApi } from '@/lib/api';
import { Bus } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import { Plus, MoreHorizontal, Edit, Trash2, LayoutGrid, CheckCircle, XCircle } from 'lucide-react';
import { getBusTypeColor, getAmenityIcon } from '@/lib/utils';
import toast from 'react-hot-toast';

export default function ManageBusesPage() {
    const { language, t } = useLanguage();
    const [buses, setBuses] = useState<Bus[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchBuses();
    }, []);

    const fetchBuses = async () => {
        try {
            const response = await busesApi.getAll();
            setBuses(response.data.data);
        } catch (error) {
            console.error('Failed to fetch buses:', error);
            toast.error(language === 'fr' ? 'Erreur de chargement' : 'Failed to load buses');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(language === 'fr' ? 'Êtes-vous sûr de vouloir supprimer ce bus ?' : 'Are you sure you want to delete this bus?')) {
            return;
        }

        try {
            await busesApi.delete(id);
            toast.success(language === 'fr' ? 'Bus supprimé avec succès' : 'Bus deleted successfully');
            fetchBuses();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to delete bus');
        }
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50">
                <div className="container-custom py-8">
                    <div className="flex justify-between items-center mb-6">
                        <div>
                            <h1 className="text-2xl font-bold">
                                {language === 'fr' ? 'Gestion des Bus' : 'Manage Buses'}
                            </h1>
                            <p className="text-gray-500">
                                {language === 'fr' ? 'Gérez votre flotte de bus' : 'Manage your bus fleet'}
                            </p>
                        </div>
                        <Button asChild>
                            <Link href="/agency/buses/new">
                                <Plus className="mr-2 h-4 w-4" />
                                {language === 'fr' ? 'Ajouter un bus' : 'Add Bus'}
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
                            ) : buses.length === 0 ? (
                                <div className="text-center py-12">
                                    <p className="text-gray-500 mb-4">
                                        {language === 'fr' ? 'Aucun bus trouvé' : 'No buses found'}
                                    </p>
                                    <Button variant="outline" asChild>
                                        <Link href="/agency/buses/new">
                                            {language === 'fr' ? 'Ajouter votre premier bus' : 'Add your first bus'}
                                        </Link>
                                    </Button>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>{language === 'fr' ? 'Numéro' : 'Bus Number'}</TableHead>
                                            <TableHead>{language === 'fr' ? 'Plaque' : 'Plate Number'}</TableHead>
                                            <TableHead>{language === 'fr' ? 'Type' : 'Type'}</TableHead>
                                            <TableHead>{language === 'fr' ? 'Sièges' : 'Seats'}</TableHead>
                                            <TableHead>{language === 'fr' ? 'Équipements' : 'Amenities'}</TableHead>
                                            <TableHead>{language === 'fr' ? 'Statut' : 'Status'}</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {buses.map((bus) => (
                                            <TableRow key={bus.id}>
                                                <TableCell className="font-medium">{bus.bus_number}</TableCell>
                                                <TableCell>{bus.plate_number}</TableCell>
                                                <TableCell>
                                                    <Badge className={getBusTypeColor(bus.bus_type)}>
                                                        {bus.bus_type}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>{bus.total_seats}</TableCell>
                                                <TableCell>
                                                    <div className="flex gap-1">
                                                        {bus.amenities.slice(0, 3).map((amenity) => (
                                                            <span key={amenity.key} title={language === 'fr' ? amenity.name_fr : amenity.name_en}>
                                                                {getAmenityIcon(amenity.key)}
                                                            </span>
                                                        ))}
                                                        {bus.amenities.length > 3 && (
                                                            <span className="text-xs text-gray-500">+{bus.amenities.length - 3}</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {bus.status === 'active' ? (
                                                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                                                            <CheckCircle className="w-3 h-3 mr-1" /> Active
                                                        </Badge>
                                                    ) : (
                                                        <Badge variant="outline" className="bg-gray-50 text-gray-700 border-gray-200">
                                                            <XCircle className="w-3 h-3 mr-1" /> {bus.status}
                                                        </Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" className="h-8 w-8 p-0">
                                                                <span className="sr-only">Open menu</span>
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/agency/buses/${bus.id}/edit`}>
                                                                    <Edit className="mr-2 h-4 w-4" />
                                                                    {language === 'fr' ? 'Modifier' : 'Edit'}
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem asChild>
                                                                <Link href={`/agency/buses/${bus.id}/seat-layout`}>
                                                                    <LayoutGrid className="mr-2 h-4 w-4" />
                                                                    {language === 'fr' ? 'Plan des sièges' : 'Seat Layout'}
                                                                </Link>
                                                            </DropdownMenuItem>
                                                            <DropdownMenuItem
                                                                onClick={() => handleDelete(bus.id)}
                                                                className="text-red-600 focus:text-red-600"
                                                            >
                                                                <Trash2 className="mr-2 h-4 w-4" />
                                                                {language === 'fr' ? 'Supprimer' : 'Delete'}
                                                            </DropdownMenuItem>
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