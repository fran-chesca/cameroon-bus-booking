import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function FAQPage() {
    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 container-custom py-12 max-w-3xl">
                <h1 className="text-3xl font-bold mb-8">Frequently Asked Questions</h1>

                <Accordion type="single" collapsible>
                    <AccordionItem value="item-1">
                        <AccordionTrigger>How do I book a ticket?</AccordionTrigger>
                        <AccordionContent>
                            Simply search for your destination, select a bus, choose your seat, and pay securely using Mobile Money.
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-2">
                        <AccordionTrigger>Can I cancel my booking?</AccordionTrigger>
                        <AccordionContent>
                            Yes, cancellations are allowed up to 2 hours before departure. Check our Cancellation Policy for refund details.
                        </AccordionContent>
                    </AccordionItem>
                    <AccordionItem value="item-3">
                        <AccordionTrigger>Do I need to print my ticket?</AccordionTrigger>
                        <AccordionContent>
                            No, you can show the QR code on your phone at the agency.
                        </AccordionContent>
                    </AccordionItem>
                </Accordion>
            </main>
            <Footer />
        </div>
    );
}