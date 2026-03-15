import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';

export default function TermsPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 container-custom py-12 prose max-w-none">
                <h1>Terms of Service</h1>
                <p>Last updated: February 2026</p>
                <h3>1. Introduction</h3>
                <p>Welcome to B&E Travel. By using our website, you agree to these terms.</p>
                <h3>2. Bookings</h3>
                <p>All bookings are subject to availability and agency confirmation.</p>
                {/* Add more terms here */}
            </main>
            <Footer />
        </div>
    );
}