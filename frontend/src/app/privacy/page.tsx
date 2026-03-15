import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function PrivacyPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 container-custom py-12 prose max-w-none">
                <h1>Privacy Policy</h1>
                <p>Your privacy is important to us.</p>
                <h3>Data Collection</h3>
                <p>We collect your name, email, and phone number solely for booking purposes.</p>
            </main>
            <Footer />
        </div>
    );
}