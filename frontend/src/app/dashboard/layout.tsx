// app/dashboard/layout.tsx

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { useLanguage } from '@/contexts/LanguageContext';
import {
    LayoutDashboard,
    Ticket,
    CreditCard,
    Settings,
    Bell,
    User
} from 'lucide-react';
import { cn } from '@/lib/utils';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const { language, t } = useLanguage();

    const navigation = [
        { name: language === 'fr' ? 'Aperçu' : 'Overview', href: '/dashboard', icon: LayoutDashboard },
        { name: language === 'fr' ? 'Mes Réservations' : 'My Bookings', href: '/dashboard/bookings', icon: Ticket },
        { name: language === 'fr' ? 'Historique Paiements' : 'Payment History', href: '/dashboard/payments', icon: CreditCard },
        { name: language === 'fr' ? 'Notifications' : 'Notifications', href: '/dashboard/notifications', icon: Bell },
        { name: language === 'fr' ? 'Paramètres' : 'Settings', href: '/dashboard/settings', icon: Settings },
    ];

    return (
        <div className="min-h-screen flex flex-col bg-gray-50/50">
            <Header />

            <div className="flex-1 container-custom py-8">
                <div className="flex flex-col lg:flex-row gap-8 items-start">
                    {/* Sidebar */}
                    <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-24 self-start">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden sticky top-24">
                            <div className="p-4 bg-primary/5 border-b border-gray-100">
                                <h2 className="font-semibold text-gray-900">
                                    {language === 'fr' ? 'Mon Compte' : 'My Account'}
                                </h2>
                            </div>
                            <nav className="p-2 space-y-1">
                                {navigation.map((item) => {
                                    const isActive = pathname === item.href;
                                    return (
                                        <Link
                                            key={item.name}
                                            href={item.href}
                                            className={cn(
                                                "flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors",
                                                isActive
                                                    ? "bg-primary text-primary-foreground"
                                                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                                            )}
                                        >
                                            <item.icon className={cn("h-5 w-5", isActive ? "text-primary-foreground" : "text-gray-400")} />
                                            {item.name}
                                        </Link>
                                    );
                                })}
                            </nav>
                        </div>
                    </aside>

                    {/* Main Content */}
                    <main className="flex-1 w-full min-w-0">
                        {children}
                    </main>
                </div>
            </div>

            <Footer />
        </div>
    );
}