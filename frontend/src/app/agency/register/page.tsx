// app/agency/register/page.tsx

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/contexts/LanguageContext';
import { agenciesApi, citiesApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Bus, Loader2, CheckCircle, MapPin, Eye, EyeOff, Building2, Phone, Mail, FileText, Lock, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { isValidCameroonPhone } from '@/lib/utils';
import { City } from '@/types';
import { FadeIn } from '@/components/ui/animations';

export default function AgencyRegisterPage() {
    const { language } = useLanguage();
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [cities, setCities] = useState<City[]>([]);

    const [showPassword, setShowPassword] = useState(false);

    const [formData, setFormData] = useState({
        company_name: '',
        license_number: '',
        email: '',
        phone: '',
        address: '',
        city: '',
        password: '',
        password_confirmation: '',
        description: '',
    });

    useEffect(() => {
        const fetchCities = async () => {
            try {
                const response = await citiesApi.getAll({ active: true });
                setCities(response.data.data);
            } catch (error) {
                console.error('Failed to load cities');
            }
        };
        fetchCities();
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCityChange = (value: string) => {
        setFormData({ ...formData, city: value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.password_confirmation) {
            toast.error('Passwords do not match');
            return;
        }

        if (!isValidCameroonPhone(formData.phone)) {
            toast.error(language === 'fr'
                ? 'Numéro de téléphone invalide. Il doit commencer par 6 et avoir 9 chiffres.'
                : 'Invalid phone number. Must start with 6 and have 9 digits.');
            return;
        }

        if (!formData.city) {
            toast.error(language === 'fr' ? 'Veuillez sélectionner une ville' : 'Please select a city');
            return;
        }

        setLoading(true);

        try {
            await agenciesApi.register({
                ...formData,
                description_en: formData.description,
                description_fr: formData.description,
            });
            setSuccess(true);
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                    <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
                    <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
                </div>

                <FadeIn className="sm:mx-auto sm:w-full sm:max-w-md">
                    <Card className="border-0 shadow-2xl rounded-2xl overflow-hidden bg-white/90 backdrop-blur-sm text-center p-8">
                        <div className="mx-auto flex items-center justify-center h-20 w-20 rounded-full bg-green-100 mb-6 shadow-inner border border-green-200">
                            <CheckCircle className="h-10 w-10 text-green-600" />
                        </div>
                        <h2 className="text-3xl font-extrabold text-gray-900 mb-3 tracking-tight">
                            {language === 'fr' ? 'Demande Reçue !' : 'Application Received!'}
                        </h2>
                        <p className="text-gray-600 mb-8 leading-relaxed">
                            {language === 'fr'
                                ? 'Votre inscription a été enregistrée et un mail vous a été envoyé. Un administrateur vérifiera votre dossier pour activer votre compte partenaire.'
                                : 'Your application has been recorded and an email has been sent. An administrator will verify your details to activate your partner account.'}
                        </p>
                        <Button asChild className="w-full h-12 text-base font-bold bg-gray-900 hover:bg-gray-800 rounded-xl">
                            <Link href="/">
                                {language === 'fr' ? "Retour à l'accueil" : 'Back to Home'}
                            </Link>
                        </Button>
                    </Card>
                </FadeIn>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                <div className="absolute top-0 right-0 w-1/2 h-96 bg-purple-200/40 rounded-full mix-blend-multiply filter blur-3xl transform translate-x-1/2 -translate-y-1/2"></div>
                <div className="absolute bottom-0 left-0 w-1/2 h-96 bg-blue-200/40 rounded-full mix-blend-multiply filter blur-3xl transform -translate-x-1/2 translate-y-1/2"></div>
            </div>

            <FadeIn>
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <Link href="/" className="inline-flex items-center justify-center gap-2 mb-4 group">
                        <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2.5 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1">
                            <Bus className="h-8 w-8 text-white" />
                        </div>
                        <span className="font-extrabold text-3xl tracking-tight text-gray-900">
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">B&E </span>
                            Travel
                        </span>
                    </Link>
                    <h2 className="text-3xl font-extrabold text-gray-900 mb-2 tracking-tight">
                        {language === 'fr' ? 'Devenir Partenaire' : 'Become a Partner'}
                    </h2>
                    <p className="text-gray-600">
                        {language === 'fr'
                            ? 'Inscrivez votre agence de voyage et développez votre clientèle.'
                            : 'Register your travel agency and grow your customer base.'}
                    </p>
                </div>
            </FadeIn>

            {/* CHANGED THIS: max-w-2xl is now max-w-lg */}
            <FadeIn delay={0.2} className="mt-8 sm:mx-auto sm:w-full sm:max-w-lg">
                <Card className="border-0 shadow-xl shadow-purple-900/5 rounded-2xl overflow-hidden bg-white/80 backdrop-blur-sm">
                    <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 to-purple-500"></div>

                    <CardContent className="pt-8 px-6 sm:px-10 pb-10">
                        {/* CHANGED THIS: Removed grid columns to stack fields vertically for the narrower width */}
                        <form onSubmit={handleSubmit} className="space-y-5">

                            <div className="space-y-1.5">
                                <Label htmlFor="company_name" className="text-gray-700 font-medium">
                                    {language === 'fr' ? "Nom de l'agence" : 'Agency Name'} <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative group">
                                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                                    <Input
                                        id="company_name"
                                        name="company_name"
                                        value={formData.company_name}
                                        onChange={handleChange}
                                        className="pl-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 transition-all rounded-lg h-11"
                                        placeholder="Ex: Touristique Express"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="license_number" className="text-gray-700 font-medium">
                                    {language === 'fr' ? 'Numéro de licence' : 'License Number'} <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative group">
                                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                    <Input
                                        id="license_number"
                                        name="license_number"
                                        value={formData.license_number}
                                        onChange={handleChange}
                                        className="pl-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-blue-500/20 focus:border-blue-500 transition-all rounded-lg h-11"
                                        placeholder="LIC-2026-XYZ"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="city" className="text-gray-700 font-medium">
                                    {language === 'fr' ? 'Ville du Siège' : 'HQ City'} <span className="text-red-500">*</span>
                                </Label>
                                <Select onValueChange={handleCityChange} value={formData.city}>
                                    <SelectTrigger className="w-full h-11 bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 rounded-lg">
                                        <div className="flex items-center gap-2">
                                            <MapPin className="h-4 w-4 text-gray-400" />
                                            <SelectValue placeholder={language === 'fr' ? 'Sélectionner' : 'Select City'} />
                                        </div>
                                    </SelectTrigger>
                                    <SelectContent>
                                        {cities.map((city) => (
                                            <SelectItem key={city.id} value={city.name_en}>
                                                {language === 'fr' ? city.name_fr : city.name_en}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="address" className="text-gray-700 font-medium">
                                    {language === 'fr' ? 'Adresse complète' : 'Full Address'} <span className="text-red-500">*</span>
                                </Label>
                                <div className="relative group">
                                    <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                                    <Input
                                        id="address"
                                        name="address"
                                        value={formData.address}
                                        onChange={handleChange}
                                        className="pl-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 transition-all rounded-lg h-11"
                                        placeholder="Akwa, Rue Castelnau"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="email" className="text-gray-700 font-medium">Email <span className="text-red-500">*</span></Label>
                                <div className="relative group">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                    <Input
                                        id="email"
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        className="pl-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-blue-500/20 focus:border-blue-500 transition-all rounded-lg h-11"
                                        placeholder="contact@agence.com"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="phone" className="text-gray-700 font-medium">{language === 'fr' ? 'Téléphone' : 'Phone'} <span className="text-red-500">*</span></Label>
                                <div className="flex relative shadow-sm rounded-lg overflow-hidden group focus-within:ring-2 focus-within:ring-purple-500/20 focus-within:border-purple-500">
                                    <div className="flex items-center justify-center px-3 bg-gray-100 border border-r-0 border-gray-200 text-gray-600 font-semibold select-none text-sm">
                                        +237
                                    </div>
                                    <Input
                                        id="phone"
                                        name="phone"
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => {
                                            const val = e.target.value.replace(/\D/g, '');
                                            if (val.length <= 9) {
                                                setFormData({ ...formData, phone: val });
                                            }
                                        }}
                                        className="pl-3 rounded-l-none border-gray-200 bg-gray-50 focus:bg-white focus-visible:ring-0 focus-visible:border-transparent h-11"
                                        placeholder="6XXXXXXXX"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="password" className="text-gray-700 font-medium">Mot de passe <span className="text-red-500">*</span></Label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                                    <Input
                                        id="password"
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        required
                                        className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 transition-all rounded-lg h-11"
                                        placeholder="••••••••"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 focus:outline-none p-1"
                                    >
                                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                    </button>
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="password_confirmation" className="text-gray-700 font-medium">Confirmer <span className="text-red-500">*</span></Label>
                                <div className="relative group">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                    <Input
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password_confirmation}
                                        onChange={handleChange}
                                        required
                                        className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-blue-500/20 focus:border-blue-500 transition-all rounded-lg h-11"
                                        placeholder="••••••••"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1.5">
                                <Label htmlFor="description" className="text-gray-700 font-medium">Description (Optionnel)</Label>
                                <Input
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    className="bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 transition-all rounded-lg h-11"
                                    placeholder={language === 'fr' ? 'Décrivez brièvement votre agence...' : 'Briefly describe your agency...'}
                                />
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 mt-6 text-base font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/20 transition-all duration-300 rounded-xl"
                                disabled={loading}
                            >
                                {loading ? <Loader2 className="animate-spin h-5 w-5" /> : (language === 'fr' ? 'Soumettre l\'inscription' : 'Submit Registration')}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="mt-8 text-center pb-12">
                    <p className="text-sm text-gray-500">
                        {language === 'fr' ? 'Vous êtes un simple passager ?' : 'Are you a passenger?'}
                    </p>
                    <Link
                        href="/register"
                        className="inline-flex items-center gap-1 mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors hover:underline"
                    >
                        <User className="h-4 w-4" />
                        {language === 'fr' ? 'Créer un compte passager' : 'Create passenger account'}
                    </Link>
                </div>
            </FadeIn>
        </div>
    );
}