// components/home/WhyChooseUs.tsx

'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { Shield, Clock, Smartphone, CreditCard, HeadphonesIcon, MapPin } from 'lucide-react';

export function WhyChooseUs() {
    const { language, t } = useLanguage();

    const features = [
        {
            icon: Shield,
            title: { en: 'Safe & Secure', fr: 'Sûr et Sécurisé' },
            description: {
                en: 'All our partner agencies are verified and licensed.',
                fr: 'Toutes nos agences partenaires sont vérifiées et agréées.',
            },
            color: 'blue'
        },
        {
            icon: Clock,
            title: { en: 'Easy Booking', fr: 'Réservation Facile' },
            description: {
                en: 'Book your ticket in just a few minutes without stress.',
                fr: 'Réservez votre billet en quelques minutes sans stress.',
            },
            color: 'purple'
        },
        {
            icon: CreditCard,
            title: { en: 'Mobile Money', fr: 'Mobile Money' },
            description: {
                en: 'Pay easily and securely with MTN MoMo or Orange Money.',
                fr: 'Payez facilement et en toute sécurité avec MTN MoMo ou Orange Money.',
            },
            color: 'blue'
        },
        {
            icon: Smartphone,
            title: { en: 'E-Tickets', fr: 'E-Tickets' },
            description: {
                en: 'Get your digital ticket instantly directly on your phone.',
                fr: 'Recevez votre billet numérique instantanément sur votre téléphone.',
            },
            color: 'purple'
        },
        {
            icon: MapPin,
            title: { en: '95+ Cities', fr: '95+ Villes' },
            description: {
                en: 'Travel to any major city across all regions of Cameroon.',
                fr: 'Voyagez vers toutes les grandes villes à travers le Cameroun.',
            },
            color: 'blue'
        },
        {
            icon: HeadphonesIcon,
            title: { en: '24/7 Support', fr: 'Support 24/7' },
            description: {
                en: 'Our dedicated team is here to help you anytime you need.',
                fr: 'Notre équipe dédiée est là pour vous aider à tout moment.',
            },
            color: 'purple'
        },
    ];

    return (
        <section className="py-24 relative overflow-hidden bg-white">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 transform -translate-y-1/2"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-purple-50 rounded-full mix-blend-multiply filter blur-3xl opacity-70 transform translate-y-1/2"></div>
            </div>

            <div className="container-custom relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <span className="text-purple-600 font-bold tracking-wider uppercase text-sm mb-3 block">
                        {language === 'fr' ? 'L\'Avantage B&E Travel' : 'The B&E Travel Advantage'}
                    </span>
                    <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6 tracking-tight">
                        {t('home.why_choose')}
                    </h2>
                    <p className="text-lg text-gray-600">
                        {language === 'fr'
                            ? 'Nous avons repensé la façon dont vous voyagez. Découvrez pourquoi des milliers de passagers nous font confiance chaque jour.'
                            : 'We have reimagined the way you travel. Discover why thousands of passengers trust us every day.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => {
                        // Alternate colors between Blue and Purple themes
                        const isBlue = feature.color === 'blue';

                        return (
                            <div
                                key={index}
                                className="group relative bg-white rounded-2xl p-8 border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 overflow-hidden"
                            >
                                {/* Hover Gradient effect at the top of the card */}
                                <div className={`absolute top-0 left-0 w-full h-1 transition-all duration-300 opacity-0 group-hover:opacity-100 ${
                                    isBlue ? 'bg-gradient-to-r from-blue-400 to-blue-600' : 'bg-gradient-to-r from-purple-400 to-purple-600'
                                }`}></div>

                                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl mb-6 transition-transform duration-300 group-hover:scale-110 ${
                                    isBlue
                                        ? 'bg-blue-50 text-blue-600 shadow-blue-100'
                                        : 'bg-purple-50 text-purple-600 shadow-purple-100'
                                } shadow-inner`}>
                                    <feature.icon className="h-8 w-8" strokeWidth={1.5} />
                                </div>

                                <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-gray-800 transition-colors">
                                    {language === 'fr' ? feature.title.fr : feature.title.en}
                                </h3>

                                <p className="text-gray-600 leading-relaxed">
                                    {language === 'fr' ? feature.description.fr : feature.description.en}
                                </p>
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}