// app/agency/terminals/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { terminalsApi, citiesApi } from '@/lib/api';
import { Terminal, City } from '@/types';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { MapPin, Phone, Trash2, Plus, Building2, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { isValidCameroonPhone } from '@/lib/utils';

export default function ManageTerminalsPage() {
    const { language } = useLanguage();
    const [terminals, setTerminals] = useState<Terminal[]>([]);
    const [cities, setCities] = useState<City[]>([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        city_id: '',
        name: '',
        address: '',
        phone: '',
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        setLoading(true);
        try {
            const [terminalsRes, citiesRes] = await Promise.all([
                terminalsApi.getAll(),
                citiesApi.getAll({ active: true })
            ]);
            setTerminals(terminalsRes.data.data);
            setCities(citiesRes.data.data);
        } catch (error) {
            toast.error('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm(language === 'fr' ? 'Supprimer cette agence ?' : 'Delete this branch?')) return;

        try {
            await terminalsApi.delete(id);
            toast.success(language === 'fr' ? 'Agence supprimée' : 'Branch deleted');
            fetchData();
        } catch (error) {
            toast.error('Failed to delete');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.city_id || !formData.name || !formData.address) {
            toast.error('Please fill all required fields');
            return;
        }

        if (formData.phone && !isValidCameroonPhone(formData.phone)) {
            toast.error('Invalid phone number format');
            return;
        }

        setSubmitting(true);
        try {
            await terminalsApi.create({
                city_id: parseInt(formData.city_id),
                name: formData.name,
                address: formData.address,
                phone: formData.phone || undefined,
            });
            toast.success(language === 'fr' ? 'Agence ajoutée' : 'Branch added successfully');
            setFormData({ city_id: '', name: '', address: '', phone: '' });
            setShowForm(false);
            fetchData();
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to add branch');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col bg-gray-50">
            <Header />
            <main className="flex-1 container-custom py-12">
                <div className="flex justify-between items-center mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900">
                            {language === 'fr' ? 'Nos Agences / Guichets' : 'Our Branches / Terminals'}
                        </h1>
                        <p className="text-gray-500 mt-1">
                            {language === 'fr' ? 'Gérez vos points de vente physiques.' : 'Manage your physical ticket offices.'}
                        </p>
                    </div>
                    <Button onClick={() => setShowForm(!showForm)}>
                        {showForm ? (language === 'fr' ? 'Annuler' : 'Cancel') : (
                            <><Plus className="h-4 w-4 mr-2" /> {language === 'fr' ? 'Ajouter un guichet' : 'Add Branch'}</>
                        )}
                    </Button>
                </div>

                {/* Add Form */}
                {showForm && (
                    <Card className="mb-8 border-primary/20 shadow-md">
                        <CardHeader>
                            <CardTitle>{language === 'fr' ? 'Ajouter une nouvelle agence' : 'Add New Branch'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>{language === 'fr' ? 'Nom du Guichet (ex: VIP Akwa)' : 'Branch Name (e.g. VIP Akwa)'} *</Label>
                                        <Input value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} required />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{language === 'fr' ? 'Ville' : 'City'} *</Label>
                                        <Select value={formData.city_id} onValueChange={v => setFormData({...formData, city_id: v})}>
                                            <SelectTrigger><SelectValue placeholder="Select City" /></SelectTrigger>
                                            <SelectContent>
                                                {cities.map(c => (
                                                    <SelectItem key={c.id} value={c.id.toString()}>
                                                        {language === 'fr' ? c.name_fr : c.name_en}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{language === 'fr' ? 'Adresse complète' : 'Full Address'} *</Label>
                                        <Input value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} required placeholder="Face Total..." />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{language === 'fr' ? 'Téléphone du guichet' : 'Branch Phone'}</Label>
                                        <Input value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value.replace(/\D/g, '')})} placeholder="6XXXXXXXX" />
                                    </div>
                                </div>
                                <div className="flex justify-end pt-4">
                                    <Button type="submit" disabled={submitting}>
                                        {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : (language === 'fr' ? 'Enregistrer' : 'Save Branch')}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* List Terminals */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3].map(i => <Skeleton key={i} className="h-40 rounded-xl" />)}
                    </div>
                ) : terminals.length === 0 ? (
                    <div className="text-center py-20 bg-white rounded-xl shadow-sm border border-gray-100">
                        <Building2 className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900">
                            {language === 'fr' ? 'Aucun guichet enregistré' : 'No branches registered'}
                        </h3>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {terminals.map(terminal => (
                            <Card key={terminal.id} className="relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-1 h-full bg-primary"></div>
                                <CardContent className="p-6">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900">{terminal.name}</h3>
                                            <Badge variant="secondary" className="mt-1 bg-blue-50 text-blue-700">
                                                {language === 'fr' ? terminal.city?.name_fr : terminal.city?.name_en}
                                            </Badge>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-red-500 hover:text-red-700 hover:bg-red-50 -mr-2 -mt-2 opacity-0 group-hover:opacity-100 transition-opacity"
                                            onClick={() => handleDelete(terminal.id)}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                    <div className="space-y-2 text-sm text-gray-600">
                                        <div className="flex items-start gap-2">
                                            <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                                            <span>{terminal.address}</span>
                                        </div>
                                        {terminal.phone && (
                                            <div className="flex items-center gap-2">
                                                <Phone className="h-4 w-4 shrink-0" />
                                                <span>+237 {terminal.phone}</span>
                                            </div>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                )}
            </main>
            <Footer />
        </div>
    );
}