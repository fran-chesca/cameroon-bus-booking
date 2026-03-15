// components/layout/Header.tsx

'use client';

import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import {
    Bus,
    Menu,
    User,
    LogOut,
    Settings,
    LayoutDashboard,
    Globe,
    ChevronDown
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

export function Header() {
    const { user, isAuthenticated, logout, isLoading } = useAuth();
    const { language, setLanguage, t } = useLanguage();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [mounted, setMounted] = useState(false);

    // Prevent hydration mismatch by only rendering dynamic content after mount
    useEffect(() => {
        setMounted(true);
    }, []);

    const navigation = [
        { name: t('nav.home'), href: '/' },
        { name: t('nav.search'), href: '/search' },
        { name: t('nav.agencies'), href: '/agencies' },
    ];

    const getDashboardLink = () => {
        if (user?.role === 'admin') return '/admin';
        if (user?.role === 'agency') return '/agency';
        return '/dashboard';
    };

    return (
        <header className="bg-white shadow-sm sticky top-0 z-50">
            <nav className="container-custom">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2">
                        <Bus className="h-8 w-8 text-primary" />
                        <span className="font-bold text-xl text-primary"><span className="text-purple-700">B&E </span>Travel</span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        {navigation.map((item) => (
                            <Link
                                key={item.name}
                                href={item.href}
                                className="text-gray-600 hover:text-primary font-medium transition-colors"
                            >
                                {item.name}
                            </Link>
                        ))}
                    </div>

                    {/* Right side - Only render after mount to prevent hydration mismatch */}
                    <div className="hidden md:flex items-center gap-4">
                        {/* Language Switcher */}
                        {mounted && (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="gap-1">
                                        <Globe className="h-4 w-4" />
                                        {language.toUpperCase()}
                                        <ChevronDown className="h-3 w-3" />
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                    <DropdownMenuItem onClick={() => setLanguage('en')}>
                                        🇬🇧 English
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => setLanguage('fr')}>
                                        🇫🇷 Français
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}

                        {/* Auth Buttons - Only render after mount */}
                        {mounted && !isLoading && (
                            <>
                                {isAuthenticated ? (
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="ghost" className="gap-2">
                                                <Avatar className="h-8 w-8">
                                                    <AvatarImage src={user?.avatar || undefined} />
                                                    <AvatarFallback>
                                                        {user?.name?.charAt(0).toUpperCase()}
                                                    </AvatarFallback>
                                                </Avatar>
                                                <span className="hidden lg:block">{user?.name}</span>
                                                <ChevronDown className="h-4 w-4" />
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end" className="w-56">
                                            <div className="px-2 py-1.5">
                                                <p className="text-sm font-medium">{user?.name}</p>
                                                <p className="text-xs text-muted-foreground">{user?.email}</p>
                                            </div>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem asChild>
                                                <Link href={getDashboardLink()} className="cursor-pointer">
                                                    <LayoutDashboard className="mr-2 h-4 w-4" />
                                                    {t('nav.dashboard')}
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Link href="/dashboard/bookings" className="cursor-pointer">
                                                    <Bus className="mr-2 h-4 w-4" />
                                                    {t('nav.bookings')}
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuItem asChild>
                                                <Link href="/dashboard/settings" className="cursor-pointer">
                                                    <Settings className="mr-2 h-4 w-4" />
                                                    Settings
                                                </Link>
                                            </DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={logout} className="cursor-pointer text-red-600">
                                                <LogOut className="mr-2 h-4 w-4" />
                                                {t('nav.logout')}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                ) : (
                                    <div className="flex items-center gap-2">
                                        <Button variant="ghost" asChild>
                                            <Link href="/login">{t('nav.login')}</Link>
                                        </Button>
                                        <Button asChild>
                                            <Link href="/register">{t('nav.register')}</Link>
                                        </Button>
                                    </div>
                                )}
                            </>
                        )}

                        {/* Loading state */}
                        {mounted && isLoading && (
                            <div className="h-8 w-24 bg-gray-200 animate-pulse rounded" />
                        )}
                    </div>

                    {/* Mobile menu button - Only render after mount */}
                    {mounted && (
                        <div className="md:hidden">
                            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon">
                                        <Menu className="h-6 w-6" />
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="right" className="w-[300px] sm:w-[350px]">
                                    <div className="flex flex-col h-full">
                                        <div className="flex items-center justify-between mb-8">
                                            <Link href="/" className="flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                                                <Bus className="h-6 w-6 text-primary" />
                                                <span className="font-bold text-lg">CameroonBus</span>
                                            </Link>
                                        </div>

                                        <div className="flex flex-col gap-4">
                                            {navigation.map((item) => (
                                                <Link
                                                    key={item.name}
                                                    href={item.href}
                                                    onClick={() => setMobileMenuOpen(false)}
                                                    className="text-lg font-medium text-gray-700 hover:text-primary py-2"
                                                >
                                                    {item.name}
                                                </Link>
                                            ))}
                                        </div>

                                        <div className="mt-auto pt-6 border-t">
                                            {/* Language Switcher */}
                                            <div className="flex gap-2 mb-4">
                                                <Button
                                                    variant={language === 'en' ? 'default' : 'outline'}
                                                    size="sm"
                                                    onClick={() => setLanguage('en')}
                                                    className="flex-1"
                                                >
                                                    🇬🇧 English
                                                </Button>
                                                <Button
                                                    variant={language === 'fr' ? 'default' : 'outline'}
                                                    size="sm"
                                                    onClick={() => setLanguage('fr')}
                                                    className="flex-1"
                                                >
                                                    🇫🇷 Français
                                                </Button>
                                            </div>

                                            {isAuthenticated ? (
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                                                        <Avatar>
                                                            <AvatarImage src={user?.avatar || undefined} />
                                                            <AvatarFallback>{user?.name?.charAt(0)}</AvatarFallback>
                                                        </Avatar>
                                                        <div>
                                                            <p className="font-medium">{user?.name}</p>
                                                            <p className="text-sm text-gray-500">{user?.email}</p>
                                                        </div>
                                                    </div>
                                                    <Button
                                                        variant="outline"
                                                        className="w-full justify-start"
                                                        asChild
                                                        onClick={() => setMobileMenuOpen(false)}
                                                    >
                                                        <Link href={getDashboardLink()}>
                                                            <LayoutDashboard className="mr-2 h-4 w-4" />
                                                            {t('nav.dashboard')}
                                                        </Link>
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        className="w-full justify-start text-red-600 hover:text-red-700"
                                                        onClick={() => {
                                                            logout();
                                                            setMobileMenuOpen(false);
                                                        }}
                                                    >
                                                        <LogOut className="mr-2 h-4 w-4" />
                                                        {t('nav.logout')}
                                                    </Button>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                    <Button className="w-full" asChild onClick={() => setMobileMenuOpen(false)}>
                                                        <Link href="/login">{t('nav.login')}</Link>
                                                    </Button>
                                                    <Button variant="outline" className="w-full" asChild onClick={() => setMobileMenuOpen(false)}>
                                                        <Link href="/register">{t('nav.register')}</Link>
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </SheetContent>
                            </Sheet>
                        </div>
                    )}

                    {/* Placeholder for mobile menu before mount */}
                    {!mounted && (
                        <div className="md:hidden">
                            <Button variant="ghost" size="icon">
                                <Menu className="h-6 w-6" />
                            </Button>
                        </div>
                    )}
                </div>
            </nav>
        </header>
    );
}