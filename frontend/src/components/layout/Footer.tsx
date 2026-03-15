// components/layout/Footer.tsx

'use client';

import Link from 'next/link';
import { Bus, Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

export function Footer() {
    const { language } = useLanguage();

    const currentYear = new Date().getFullYear();

    const links = {
        company: [
            { name: language === 'fr' ? 'À propos' : 'About Us', href: '/about' },
            { name: language === 'fr' ? 'Carrières' : 'Careers', href: '/careers' },
            { name: 'Blog', href: '/blog' },
            { name: language === 'fr' ? 'Presse' : 'Press', href: '/press' },
        ],
        support: [
            { name: language === 'fr' ? 'Centre d\'aide' : 'Help Center', href: '/help' },
            { name: language === 'fr' ? 'Contactez-nous' : 'Contact Us', href: '/contact' },
            { name: 'FAQ', href: '/faq' },
            { name: language === 'fr' ? 'Annulations' : 'Cancellations', href: '/cancellations' },
        ],
        legal: [
            { name: language === 'fr' ? 'Conditions d\'utilisation' : 'Terms of Service', href: '/terms' },
            { name: language === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy', href: '/privacy' },
            { name: language === 'fr' ? 'Politique de cookies' : 'Cookie Policy', href: '/cookies' },
        ],
        partners: [
            { name: language === 'fr' ? 'Devenir Agence' : 'Become an Agency', href: '/agency/register' },
            { name: language === 'fr' ? 'Espace Agence' : 'Agency Login', href: '/login' },
            { name: language === 'fr' ? 'Partenariats' : 'Partnerships', href: '/partnerships' },
        ],
    };

    return (
        <footer className="bg-gray-900 text-gray-300">
            <div className="container-custom py-12">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
                    {/* Brand */}
                    <div className="lg:col-span-1">
                        <Link href="/" className="flex items-center gap-2 mb-4">
                            <Bus className="h-8 w-8 text-primary" />
                            <span className="font-bold text-xl text-primary"><span className="text-purple-700">B&E </span>Travel</span>
                        </Link>
                        <p className="text-sm mb-4">
                            {language === 'fr'
                                ? 'La plateforme de réservation de bus N°1 au Cameroun. Voyagez en toute sécurité.'
                                : 'The #1 bus booking platform in Cameroon. Travel safely and comfortably.'}
                        </p>
                        <div className="flex gap-4">
                            <a href="#" className="hover:text-primary transition-colors">
                                <Facebook className="h-5 w-5" />
                            </a>
                            <a href="#" className="hover:text-primary transition-colors">
                                <Twitter className="h-5 w-5" />
                            </a>
                            <a href="#" className="hover:text-primary transition-colors">
                                <Instagram className="h-5 w-5" />
                            </a>
                        </div>
                    </div>

                    {/* Company */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">
                            {language === 'fr' ? 'Entreprise' : 'Company'}
                        </h3>
                        <ul className="space-y-2">
                            {links.company.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-sm hover:text-white transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">Support</h3>
                        <ul className="space-y-2">
                            {links.support.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-sm hover:text-white transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Partners */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">
                            {language === 'fr' ? 'Partenaires' : 'Partners'}
                        </h3>
                        <ul className="space-y-2">
                            {links.partners.map((link) => (
                                <li key={link.name}>
                                    <Link href={link.href} className="text-sm hover:text-white transition-colors">
                                        {link.name}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="font-semibold text-white mb-4">Contact</h3>
                        <ul className="space-y-3">
                            <li className="flex items-center gap-2 text-sm">
                                <Phone className="h-4 w-4" />
                                +237 678 011 836
                            </li>
                            <li className="flex items-center gap-2 text-sm">
                                <Mail className="h-4 w-4" />
                                support@cameroonbus.com
                            </li>
                            <li className="flex items-start gap-2 text-sm">
                                <MapPin className="h-4 w-4 mt-0.5" />
                                <span>Douala, Cameroun</span>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom */}
                <div className="border-t border-gray-800 mt-8 pt-8">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-sm">
                            © {currentYear} B&E Travel. {language === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.'}
                        </p>
                        <div className="flex gap-6">
                            {links.legal.map((link) => (
                                <Link
                                    key={link.name}
                                    href={link.href}
                                    className="text-sm hover:text-white transition-colors"
                                >
                                    {link.name}
                                </Link>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}