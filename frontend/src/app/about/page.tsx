import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function AboutPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 container-custom py-12">
                <h1 className="text-3xl font-bold mb-6">About Us</h1>
                <p className="mb-4">
                    B&E Travel is Cameroon's leading bus booking platform, dedicated to making inter-city travel easier, safer, and more convenient for everyone.
                </p>
                <p>
                    Founded in 2024, our mission is to digitize the transport sector in Cameroon and connect passengers with the best travel agencies across the country.
                </p>
            </main>
            <Footer />
        </div>
    );
}