import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent } from '@/components/ui/card';
import { Phone, Mail, MapPin } from 'lucide-react';

export default function ContactPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 container-custom py-12">
                <h1 className="text-3xl font-bold mb-8 text-center">Contact Us</h1>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
                    <Card>
                        <CardContent className="flex flex-col items-center p-6 text-center">
                            <Phone className="h-8 w-8 text-primary mb-4" />
                            <h3 className="font-semibold mb-2">Phone</h3>
                            <p>+237 678 011 836</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="flex flex-col items-center p-6 text-center">
                            <Mail className="h-8 w-8 text-primary mb-4" />
                            <h3 className="font-semibold mb-2">Email</h3>
                            <p>support@cameroonbus.com</p>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="flex flex-col items-center p-6 text-center">
                            <MapPin className="h-8 w-8 text-primary mb-4" />
                            <h3 className="font-semibold mb-2">Address</h3>
                            <p>Douala, Cameroon</p>
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}