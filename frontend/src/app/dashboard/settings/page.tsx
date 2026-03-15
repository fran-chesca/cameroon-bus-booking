// app/dashboard/settings/page.tsx

'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { authApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Save, Lock, User as UserIcon } from 'lucide-react';
import toast from 'react-hot-toast';

export default function SettingsPage() {
    const { user, updateUser } = useAuth();
    const { language } = useLanguage();
    const [loading, setLoading] = useState(false);

    // Initialize with empty strings to avoid uncontrolled error
    const [profileData, setProfileData] = useState({
        name: '',
        phone: '',
    });

    const [passwordData, setPasswordData] = useState({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    // Populate data when user loads
    useEffect(() => {
        if (user) {
            setProfileData({
                name: user.name || '',
                phone: user.phone || '',
            });
        }
    }, [user]);

    const handleProfileUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        try {
            const response = await authApi.updateProfile(profileData);
            updateUser(response.data.data);
            toast.success(language === 'fr' ? 'Profil mis à jour' : 'Profile updated');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to update profile');
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordUpdate = async (e: React.FormEvent) => {
        e.preventDefault();

        if (passwordData.password !== passwordData.password_confirmation) {
            toast.error(language === 'fr' ? 'Les mots de passe ne correspondent pas' : 'Passwords do not match');
            return;
        }

        setLoading(true);
        try {
            await authApi.changePassword(passwordData);
            setPasswordData({ current_password: '', password: '', password_confirmation: '' });
            toast.success(language === 'fr' ? 'Mot de passe modifié' : 'Password changed');
        } catch (error: any) {
            toast.error(error.response?.data?.message || 'Failed to change password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    {language === 'fr' ? 'Paramètres' : 'Settings'}
                </h1>
                <p className="text-gray-500">
                    {language === 'fr' ? 'Gérez vos préférences et informations personnelles' : 'Manage your preferences and personal information'}
                </p>
            </div>

            <Tabs defaultValue="profile" className="w-full">
                <TabsList className="grid w-full grid-cols-2 md:w-auto">
                    <TabsTrigger value="profile">
                        <UserIcon className="h-4 w-4 mr-2" />
                        {language === 'fr' ? 'Profil' : 'Profile'}
                    </TabsTrigger>
                    <TabsTrigger value="password">
                        <Lock className="h-4 w-4 mr-2" />
                        {language === 'fr' ? 'Sécurité' : 'Security'}
                    </TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>{language === 'fr' ? 'Informations Personnelles' : 'Personal Information'}</CardTitle>
                            <CardDescription>
                                {language === 'fr' ? 'Mettez à jour vos informations de contact.' : 'Update your contact information.'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleProfileUpdate} className="space-y-4">
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div className="space-y-2">
                                        <Label>{language === 'fr' ? 'Nom complet' : 'Full Name'}</Label>
                                        <Input
                                            value={profileData.name}
                                            onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>{language === 'fr' ? 'Téléphone' : 'Phone'}</Label>
                                        <Input
                                            value={profileData.phone}
                                            onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Email</Label>
                                        <Input value={user?.email || ''} disabled className="bg-gray-100 cursor-not-allowed" />
                                    </div>
                                </div>
                                <div className="flex justify-end">
                                    <Button type="submit" disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        <Save className="mr-2 h-4 w-4" />
                                        {language === 'fr' ? 'Enregistrer' : 'Save Changes'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Password Tab */}
                <TabsContent value="password" className="mt-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>{language === 'fr' ? 'Mot de passe' : 'Password'}</CardTitle>
                            <CardDescription>
                                {language === 'fr' ? 'Changez votre mot de passe pour sécuriser votre compte.' : 'Change your password to keep your account secure.'}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-md">
                                <div className="space-y-2">
                                    <Label>{language === 'fr' ? 'Mot de passe actuel' : 'Current Password'}</Label>
                                    <Input
                                        type="password"
                                        value={passwordData.current_password}
                                        onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>{language === 'fr' ? 'Nouveau mot de passe' : 'New Password'}</Label>
                                    <Input
                                        type="password"
                                        value={passwordData.password}
                                        onChange={(e) => setPasswordData({ ...passwordData, password: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>{language === 'fr' ? 'Confirmer le mot de passe' : 'Confirm Password'}</Label>
                                    <Input
                                        type="password"
                                        value={passwordData.password_confirmation}
                                        onChange={(e) => setPasswordData({ ...passwordData, password_confirmation: e.target.value })}
                                    />
                                </div>
                                <div className="flex justify-end pt-2">
                                    <Button type="submit" disabled={loading}>
                                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                        {language === 'fr' ? 'Mettre à jour' : 'Update Password'}
                                    </Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}