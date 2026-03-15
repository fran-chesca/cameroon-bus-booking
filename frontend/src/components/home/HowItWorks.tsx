// components/home/HowItWorks.tsx

'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { Search, MousePointerClick, CreditCard, Ticket } from 'lucide-react';

export function HowItWorks() {
    const { language } = useLanguage();

    const steps = [
        {
            icon: Search,
            step: '01',
            title: { en: 'Search', fr: 'Rechercher' },
            description: {
                en: 'Enter your departure and destination cities, select your travel date',
                fr: 'Entrez vos villes de départ et d\'arrivée, sélectionnez votre date de voyage',
            },
        },
        {
            icon: MousePointerClick,
            step: '02',
            title: { en: 'Select', fr: 'Sélectionner' },
            description: {
                en: 'Choose your preferred bus and seat from available options',
                fr: 'Choisissez votre bus et siège préférés parmi les options disponibles',
            },
        },
        {
            icon: CreditCard,
            step: '03',
            title: { en: 'Pay', fr: 'Payer' },
            description: {
                en: 'Complete payment securely with Mobile Money',
                fr: 'Effectuez le paiement en toute sécurité avec Mobile Money',
            },
        },
        {
            icon: Ticket,
            step: '04',
            title: { en: 'Travel', fr: 'Voyager' },
            description: {
                en: 'Show your e-ticket at the station and enjoy your trip',
                fr: 'Montrez votre e-ticket à la gare et profitez de votre voyage',
            },
        },
    ];

    return (
        <section className="py-16 bg-gray-900 text-white">
            <div className="container-custom">
                <h2 className="text-3xl font-bold text-center mb-4">
                    {language === 'fr' ? 'Comment Ça Marche' : 'How It Works'}
                </h2>
                <p className="text-gray-400 text-center mb-12 max-w-2xl mx-auto">
                    {language === 'fr'
                        ? 'Réservez votre billet en 4 étapes simples'
                        : 'Book your ticket in 4 simple steps'}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((step, index) => (
                        <div key={index} className="text-center relative">
                            {index < steps.length - 1 && (
                                <div className="hidden lg:block absolute top-8 left-1/2 w-full h-0.5 bg-gray-700" />
                            )}
                            <div className="relative z-10 inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary text-white mb-4">
                                <step.icon className="h-8 w-8" />
                            </div>
                            <div className="text-sm text-primary font-medium mb-2">
                                {language === 'fr' ? 'ÉTAPE' : 'STEP'} {step.step}
                            </div>
                            <h3 className="text-xl font-semibold mb-2">
                                {language === 'fr' ? step.title.fr : step.title.en}
                            </h3>
                            <p className="text-gray-400">
                                {language === 'fr' ? step.description.fr : step.description.en}
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}