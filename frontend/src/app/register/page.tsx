// app/register/page.tsx

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { citiesApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter
} from "@/components/ui/dialog";
import { Bus, Mail, Lock, User, Phone, Loader2, Eye, EyeOff, MapPin, CheckCircle, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { City } from '@/types';
import { isValidCameroonPhone } from '@/lib/utils';
import { FadeIn } from '@/components/ui/animations'; // Make sure you have this component
import { Separator } from '@/components/ui/separator';

export default function RegisterPage() {
    const { register } = useAuth();
    const { language, t } = useLanguage();
    const router = useRouter();

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        city: '',
        password: '',
        password_confirmation: '',
    });

    const [cities, setCities] = useState<City[]>([]);
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [showVerifyModal, setShowVerifyModal] = useState(false);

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

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleCityChange = (value: string) => {
        setFormData({ ...formData, city: value });
    };

    const handleModalClose = () => {
        setShowVerifyModal(false);
        router.push('/login');
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.name || !formData.email || !formData.password || !formData.city || !formData.phone) {
            toast.error(language === 'fr' ? 'Veuillez remplir tous les champs obligatoires' : 'Please fill in all required fields');
            return;
        }

        if (formData.password !== formData.password_confirmation) {
            toast.error(language === 'fr' ? 'Les mots de passe ne correspondent pas' : 'Passwords do not match');
            return;
        }

        if (formData.password.length < 8) {
            toast.error(language === 'fr' ? 'Le mot de passe doit contenir au moins 8 caractères' : 'Password must be at least 8 characters');
            return;
        }

        if (!isValidCameroonPhone(formData.phone)) {
            toast.error(language === 'fr'
                ? 'Numéro de téléphone invalide. Il doit commencer par 6 et avoir 9 chiffres.'
                : 'Invalid phone number. Must start with 6 and have 9 digits.');
            return;
        }

        setLoading(true);
        try {
            await register(formData);
            setShowVerifyModal(true);
        } catch (error) {
            // Error handled in context
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-purple-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30"></div>
            </div>

            <FadeIn>
                <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
                    <Link href="/" className="inline-flex items-center justify-center gap-2 mb-6 group">
                        <div className="bg-gradient-to-br from-blue-600 to-purple-600 p-2.5 rounded-xl shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:-translate-y-1">
                            <Bus className="h-8 w-8 text-white" />
                        </div>
                        <span className="font-extrabold text-3xl tracking-tight text-gray-900">
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">B&E </span>
                            Travel
                        </span>
                    </Link>
                    <h2 className="text-3xl font-bold text-gray-900 mb-2">
                        {language === 'fr' ? 'Rejoignez-nous' : 'Create an account'}
                    </h2>
                    <p className="text-sm text-gray-600">
                        {t('auth.have_account')}{' '}
                        <Link href="/login" className="font-semibold text-purple-600 hover:text-purple-700 hover:underline transition-colors">
                            {t('auth.login')}
                        </Link>
                    </p>
                </div>
            </FadeIn>

            <FadeIn delay={0.2} className="mt-8 sm:mx-auto sm:w-full sm:max-w-[500px]">
                <Card className="border-0 shadow-xl shadow-blue-900/5 rounded-2xl overflow-hidden bg-white/80 backdrop-blur-sm">
                    {/* Top Accent Line */}
                    <div className="h-1.5 w-full bg-gradient-to-r from-blue-500 to-purple-500"></div>

                    <CardContent className="pt-8 px-6 sm:px-10 pb-10">
                        <form onSubmit={handleSubmit} className="space-y-6">

                            {/* Personal Info Group */}
                            <div className="space-y-5">
                                <div className="grid grid-cols-1 gap-5">
                                    {/* Name */}
                                    <div className="space-y-1.5">
                                        <Label htmlFor="name" className="text-gray-700 font-medium">
                                            {language === 'fr' ? 'Nom complet' : 'Full Name'} <span className="text-red-500">*</span>
                                        </Label>
                                        <div className="relative group">
                                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                                            <Input
                                                id="name"
                                                name="name"
                                                type="text"
                                                value={formData.name}
                                                onChange={handleChange}
                                                className="pl-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 transition-all rounded-lg h-11"
                                                placeholder="John Doe"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* Email */}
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
                                                placeholder="john@example.com"
                                                required
                                            />
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    {/* Phone Input */}
                                    <div className="space-y-1.5">
                                        <Label htmlFor="phone" className="text-gray-700 font-medium">
                                            {language === 'fr' ? 'Téléphone' : 'Phone'} <span className="text-red-500">*</span>
                                        </Label>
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
                                                className="rounded-l-none border-gray-200 bg-gray-50 focus:bg-white focus-visible:ring-0 focus-visible:border-transparent h-11 border-l-0"
                                                placeholder="6XXXXXXXX"
                                                required
                                            />
                                        </div>
                                    </div>

                                    {/* City Selection */}
                                    <div className="space-y-1.5">
                                        <Label className="text-gray-700 font-medium">
                                            {language === 'fr' ? 'Ville' : 'City'} <span className="text-red-500">*</span>
                                        </Label>
                                        <Select onValueChange={handleCityChange} value={formData.city}>
                                            <SelectTrigger className="w-full h-11 bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 rounded-lg">
                                                <div className="flex items-center gap-2">
                                                    <MapPin className="h-4 w-4 text-gray-400" />
                                                    <SelectValue placeholder={language === 'fr' ? 'Sélectionner' : 'Select'} />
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
                                </div>
                            </div>

                            <Separator className="bg-gray-100" />

                            {/* Password Group */}
                            <div className="space-y-5">
                                {/* Password */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="password" className="text-gray-700 font-medium">
                                        {t('auth.password')} <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative group">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-purple-500 transition-colors" />
                                        <Input
                                            id="password"
                                            name="password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={formData.password}
                                            onChange={handleChange}
                                            className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-purple-500/20 focus:border-purple-500 transition-all rounded-lg h-11"
                                            placeholder="••••••••"
                                            required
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

                                {/* Confirm Password */}
                                <div className="space-y-1.5">
                                    <Label htmlFor="password_confirmation" className="text-gray-700 font-medium">
                                        {t('auth.confirm_password')} <span className="text-red-500">*</span>
                                    </Label>
                                    <div className="relative group">
                                        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                                        <Input
                                            id="password_confirmation"
                                            name="password_confirmation"
                                            type={showPassword ? 'text' : 'password'}
                                            value={formData.password_confirmation}
                                            onChange={handleChange}
                                            className="pl-10 pr-10 bg-gray-50 border-gray-200 focus:bg-white focus:ring-blue-500/20 focus:border-blue-500 transition-all rounded-lg h-11"
                                            placeholder="••••••••"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>

                            <Button
                                type="submit"
                                className="w-full h-12 text-base font-bold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 shadow-lg shadow-blue-500/20 transition-all duration-300 hover:shadow-blue-500/40 rounded-xl"
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                        {language === 'fr' ? 'Création en cours...' : 'Creating account...'}
                                    </>
                                ) : (
                                    <>
                                        {t('auth.register')}
                                        <ArrowRight className="ml-2 h-5 w-5" />
                                    </>
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Agency Link */}
                <div className="mt-8 text-center">
                    <p className="text-sm text-gray-500">
                        {language === 'fr' ? 'Vous êtes une agence de voyage ?' : 'Are you a travel agency?'}
                    </p>
                    <Link
                        href="/agency/register"
                        className="inline-flex items-center gap-1 mt-2 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors hover:underline"
                    >
                        <Bus className="h-4 w-4" />
                        {language === 'fr' ? 'Inscrivez votre agence' : 'Register your agency'}
                    </Link>
                </div>
            </FadeIn>

            {/* Beautiful Verification Modal */}
            <Dialog open={showVerifyModal} onOpenChange={(open) => {
                if (!open) handleModalClose();
            }}>
                <DialogContent className="sm:max-w-md text-center p-0 overflow-hidden border-0 shadow-2xl rounded-2xl">
                    <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-8 text-white flex flex-col items-center">
                        <div className="h-20 w-20 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm mb-4 border border-white/30 shadow-inner">
                            <Mail className="h-10 w-10 text-white" />
                        </div>
                        <DialogTitle className="text-2xl font-bold text-white mb-1">
                            {language === 'fr' ? 'Vérifiez votre email' : 'Verify your email'}
                        </DialogTitle>
                        <p className="text-green-50 font-medium">
                            {language === 'fr' ? 'Presque terminé !' : 'Almost there!'}
                        </p>
                    </div>

                    <div className="p-8 bg-white">
                        <DialogDescription className="text-center text-base text-gray-600 mb-6">
                            {language === 'fr'
                                ? `Nous avons envoyé un lien de confirmation à `
                                : `We sent a confirmation link to `}
                            <span className="font-bold text-gray-900 block mt-2 text-lg">{formData.email}</span>
                            <span className="block mt-4 text-sm">
                                {language === 'fr'
                                    ? "Veuillez cliquer sur le lien dans l'email pour activer votre compte."
                                    : "Please click the link in the email to activate your account."}
                            </span>
                        </DialogDescription>
                        <DialogFooter className="sm:justify-center">
                            <Button
                                type="button"
                                onClick={handleModalClose}
                                className="w-full sm:w-auto px-8 h-11 rounded-xl bg-gray-900 hover:bg-gray-800 text-white font-medium"
                            >
                                {language === 'fr' ? 'Aller à la connexion' : 'Go to Login'}
                            </Button>
                        </DialogFooter>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}