'use client';

import { useLanguage } from '@/contexts/LanguageContext';
import { TypewriterText, FadeIn } from '@/components/ui/animations';
import { Bus, MapPin, Users } from 'lucide-react';
import Image from 'next/image';

export function HeroSection() {
    const { t, language } = useLanguage();

    return (
        // REDUCED PADDING: Changed py-16 md:py-24 to py-8 md:py-12 (and added pb-20 to make room for the floating search box)
        <section className="bg-gradient-to-r from-purple-700 via-purple-600 to-blue-700 text-white py-8 md:py-12 pb-20 md:pb-24 relative overflow-hidden">
            {/* Background decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-40 -right-40 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-white/10 rounded-full blur-3xl"></div>
            </div>

            <div className="container-custom relative z-10">
                {/* REDUCED GAP: Changed gap-12 to gap-8 */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

                    {/* Left side - Text content */}
                    {/* REDUCED SPACING: Changed space-y-6 to space-y-4 */}
                    <div className="space-y-4 text-center lg:text-left">
                        {/* Typewriter Effect on Title */}
                        <div className="flex justify-center lg:justify-start">
                            {/* REDUCED TEXT SIZE SLIGHTLY: Optional, but helps it fit better in a shorter header */}
                            <TypewriterText
                                text={t('home.hero.title')}
                                className="text-3xl md:text-4xl lg:text-5xl font-extrabold leading-tight tracking-tight"
                            />
                        </div>

                        {/* Fade in the subtitle slightly after the title */}
                        <FadeIn delay={0.8}>
                            <p className="text-lg md:text-xl text-purple-100 max-w-lg mx-auto lg:mx-0 font-light">
                                {t('home.hero.subtitle')}
                            </p>
                        </FadeIn>

                        {/* Fade in the stats badges */}
                        <FadeIn delay={1.2}>
                            {/* REDUCED TOP MARGIN: Changed mt-10 to mt-6 */}
                            <div className="flex flex-wrap justify-center lg:justify-start gap-3 mt-6">
                                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 rounded-lg shadow-sm text-sm">
                                    <Bus className="h-4 w-4" />
                                    <span className="font-medium">50+ {language === 'fr' ? 'Agences' : 'Agencies'}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 rounded-lg shadow-sm text-sm">
                                    <MapPin className="h-4 w-4" />
                                    <span className="font-medium">95+ {language === 'fr' ? 'Villes' : 'Cities'}</span>
                                </div>
                                <div className="flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-3 py-2 rounded-lg shadow-sm text-sm">
                                    <Users className="h-4 w-4" />
                                    <span className="font-medium">10K+ {language === 'fr' ? 'Voyageurs' : 'Travelers'}</span>
                                </div>
                            </div>
                        </FadeIn>
                    </div>

                    {/* Right side - Image with FadeIn */}
                    <FadeIn delay={1.5} className="relative hidden lg:block">
                        {/* REDUCED IMAGE HEIGHT: Changed aspect-[4/3] to aspect-[16/9] to make it shorter vertically */}
                        <div className="relative overflow-hidden transform rotate-1 transition-transform duration-500 max-w-md ml-auto">
                            <div className="aspect-[16/9] relative">
                                <Image
                                    src="/images/bus3.png"
                                    alt="Bus travel"
                                    fill
                                    className="object-cover"
                                    priority
                                />
                            </div>
                        </div>
                    </FadeIn>

                </div>
            </div>
        </section>
    );
}