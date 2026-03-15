// app/layout.tsx

import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './styles.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
    title: {
        default: 'CameroonBus - Book Bus Tickets Online',
        template: '%s | CameroonBus',
    },
    description: 'Book bus tickets across Cameroon easily and securely. Travel with trusted agencies.',
    keywords: ['bus', 'tickets', 'cameroon', 'travel', 'booking', 'transport'],
    authors: [{ name: 'CameroonBus' }],
    openGraph: {
        type: 'website',
        locale: 'en_US',
        url: 'https://cameroonbus.com',
        siteName: 'CameroonBus',
        title: 'CameroonBus - Book Bus Tickets Online',
        description: 'Book bus tickets across Cameroon easily and securely.',
    },
};

export default function RootLayout({
                                       children,
                                   }: {
    children: React.ReactNode;
}) {
    return (
        <html lang="en" suppressHydrationWarning>
        <body className={inter.className}>
        <Providers>{children}</Providers>
        </body>
        </html>
    );
}