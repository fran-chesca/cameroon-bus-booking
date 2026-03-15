// app/page.tsx

import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { HeroSection } from '@/components/home/HeroSection';
import { SearchBox } from '@/components/home/SearchBox';
import { PopularRoutes } from '@/components/home/PopularRoutes';
import { WhyChooseUs } from '@/components/home/WhyChooseUs';
import { FeaturedAgencies } from '@/components/home/FeaturedAgencies';
import { HowItWorks } from '@/components/home/HowItWorks';
import { FadeIn } from '@/components/ui/animations'; // Import animation

export default function HomePage() {
    return (
        <div className="min-h-screen flex flex-col bg-white">
            <Header />
            <main className="flex-1 overflow-hidden">

                <HeroSection />

                {/* Fades in immediately on load (delay 0.2) */}
                <FadeIn delay={0.2} className="container-custom -mt-12 relative z-20">
                    <SearchBox />
                </FadeIn>

                {/* These will fade in automatically when the user scrolls down to them */}
                <FadeIn>
                    <PopularRoutes />
                </FadeIn>

                <FadeIn>
                    <WhyChooseUs />
                </FadeIn>

                <FadeIn>
                    <HowItWorks />
                </FadeIn>

                <FadeIn>
                    <FeaturedAgencies />
                </FadeIn>

            </main>
            <Footer />
        </div>
    );
}