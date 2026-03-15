// app/agency/scan/page.tsx

'use client';

import { useState } from 'react';
import { QrReader } from 'react-qr-reader';
import { ticketsApi } from '@/lib/api';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, QrCode, Search, CheckCircle, XCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TicketScannerPage() {
    const [manualCode, setManualCode] = useState('');
    const [loading, setLoading] = useState(false);
    const [verificationResult, setVerificationResult] = useState<any>(null);
    const [cameraOpen, setCameraOpen] = useState(false);

    const handleVerify = async (code: string) => {
        if (!code) return;

        setLoading(true);
        setVerificationResult(null);
        setCameraOpen(false); // Close camera immediately on scan

        try {
            // Check if code is JSON (QR data) or just ticket number
            let codeToSend = code;
            try {
                const parsed = JSON.parse(code);
                if (parsed.ticket) codeToSend = parsed.ticket;
            } catch (e) {
                // Not JSON, treat as raw ticket number
            }

            const response = await ticketsApi.validate(codeToSend);
            const { ticket, passenger } = response.data.data;

            setVerificationResult({
                status: 'success',
                ticket,
                passenger
            });
            toast.success('Ticket Verified Successfully!');
        } catch (error: any) {
            console.error(error);
            setVerificationResult({
                status: 'error',
                message: error.response?.data?.message || 'Invalid Ticket'
            });
            toast.error('Verification Failed');
        } finally {
            setLoading(false);
        }
    };

    const handleScan = (result: any, error: any) => {
        if (result) {
            handleVerify(result?.text);
        }
        // Ignore scan errors (they happen constantly when no QR is in view)
    };

    return (
        <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1 bg-gray-50 py-8">
                <div className="container-custom max-w-md mx-auto">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-center flex items-center justify-center gap-2">
                                <QrCode className="h-6 w-6" />
                                Ticket Verification
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">

                            {/* Verification Result */}
                            {verificationResult && (
                                <div className={`p-6 rounded-lg text-center border-2 ${
                                    verificationResult.status === 'success'
                                        ? 'bg-green-50 border-green-200 text-green-800'
                                        : 'bg-red-50 border-red-200 text-red-800'
                                }`}>
                                    {verificationResult.status === 'success' ? (
                                        <>
                                            <div className="mx-auto bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                                                <CheckCircle className="h-8 w-8 text-green-600" />
                                            </div>
                                            <h3 className="text-2xl font-bold mb-1">Valid Ticket</h3>
                                            <p className="text-sm opacity-80 mb-4">Ticket marked as used</p>

                                            <div className="text-left bg-white/60 p-4 rounded-md space-y-2 text-sm">
                                                <div className="flex justify-between">
                                                    <span className="font-semibold">Passenger:</span>
                                                    <span>{verificationResult.passenger.first_name} {verificationResult.passenger.last_name}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="font-semibold">Seat:</span>
                                                    <span>{verificationResult.passenger.seat_number}</span>
                                                </div>
                                                <div className="flex justify-between">
                                                    <span className="font-semibold">Ticket #:</span>
                                                    <span className="font-mono">{verificationResult.ticket.ticket_number}</span>
                                                </div>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="mx-auto bg-red-100 w-16 h-16 rounded-full flex items-center justify-center mb-4">
                                                <XCircle className="h-8 w-8 text-red-600" />
                                            </div>
                                            <h3 className="text-2xl font-bold mb-2">Invalid Ticket</h3>
                                            <p className="font-medium">{verificationResult.message}</p>
                                        </>
                                    )}

                                    <Button
                                        className="mt-6 w-full"
                                        onClick={() => setVerificationResult(null)}
                                        variant={verificationResult.status === 'success' ? 'default' : 'destructive'}
                                    >
                                        Scan Next Ticket
                                    </Button>
                                </div>
                            )}

                            {/* Scanner Interface */}
                            {!verificationResult && (
                                <>
                                    {cameraOpen ? (
                                        <div className="rounded-xl overflow-hidden border-2 border-primary bg-black relative">
                                            <QrReader
                                                onResult={handleScan}
                                                constraints={{ facingMode: 'environment' }}
                                                className="w-full"
                                                videoStyle={{ objectFit: 'cover' }}
                                            />
                                            <div className="absolute top-4 right-4 z-10">
                                                <Button
                                                    size="sm"
                                                    variant="secondary"
                                                    onClick={() => setCameraOpen(false)}
                                                >
                                                    Close
                                                </Button>
                                            </div>
                                            <div className="absolute bottom-4 left-0 right-0 text-center text-white text-sm bg-black/50 py-2">
                                                Align QR code within frame
                                            </div>
                                        </div>
                                    ) : (
                                        <Button
                                            className="w-full h-32 flex flex-col gap-3 text-lg"
                                            variant="outline"
                                            onClick={() => setCameraOpen(true)}
                                        >
                                            <QrCode className="h-12 w-12" />
                                            Scan QR Code
                                        </Button>
                                    )}

                                    <div className="relative py-2">
                                        <div className="absolute inset-0 flex items-center">
                                            <span className="w-full border-t" />
                                        </div>
                                        <div className="relative flex justify-center text-xs uppercase">
                                            <span className="bg-white px-2 text-muted-foreground">Or enter manually</span>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        <Input
                                            placeholder="TKT-2024-XXXXXX"
                                            value={manualCode}
                                            onChange={(e) => setManualCode(e.target.value)}
                                            className="font-mono uppercase"
                                        />
                                        <Button onClick={() => handleVerify(manualCode)} disabled={loading || !manualCode}>
                                            {loading ? <Loader2 className="animate-spin" /> : <Search className="h-4 w-4" />}
                                        </Button>
                                    </div>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </main>
            <Footer />
        </div>
    );
}