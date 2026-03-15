// app/dashboard/notifications/page.tsx

'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { Card, CardContent } from '@/components/ui/card';
import { Bell } from 'lucide-react';

export default function NotificationsPage() {
    const { language } = useLanguage();

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    {language === 'fr' ? 'Notifications' : 'Notifications'}
                </h1>
                <p className="text-gray-500">
                    {language === 'fr' ? 'Mises à jour et alertes' : 'Updates and alerts'}
                </p>
            </div>

            <Card className="border-dashed border-2 bg-gray-50/50">
                <CardContent className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
                        <Bell className="h-10 w-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        {language === 'fr' ? 'Aucune notification' : 'No notifications'}
                    </h3>
                    <p className="text-gray-500 max-w-sm mx-auto leading-relaxed">
                        {language === 'fr'
                            ? 'Vous êtes à jour ! Les nouvelles notifications concernant vos voyages apparaîtront ici.'
                            : 'You are all caught up! New notifications about your trips will appear here.'}
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}