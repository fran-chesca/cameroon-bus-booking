// app/verify-email/page.tsx

'use client';

import { useEffect, useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';
import Link from 'next/link';

function VerifyContent() {
    const searchParams = useSearchParams();
    const router = useRouter();

    const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying');
    const [message, setMessage] = useState('');

    // Extract query parameters
    const id = searchParams.get('id');
    const hash = searchParams.get('hash');
    const expires = searchParams.get('expires');
    const signature = searchParams.get('signature');

    useEffect(() => {
        if (!id || !hash || !expires || !signature) {
            setStatus('error');
            setMessage('Invalid verification link.');
            return;
        }

        const verify = async () => {
            try {
                // Construct query string for Laravel signature verification
                const query = `expires=${expires}&signature=${signature}`;

                await authApi.verifyEmail(id, hash, query);
                setStatus('success');

                // Auto redirect after 3 seconds
                setTimeout(() => {
                    router.push('/dashboard');
                }, 3000);

            } catch (error: any) {
                setStatus('error');
                setMessage(error.response?.data?.message || 'Verification failed. Link may be expired.');
            }
        };

        verify();
    }, [id, hash, expires, signature, router]);

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
            <Card className="w-full max-w-md text-center">
                <CardHeader>
                    <CardTitle>Email Verification</CardTitle>
                </CardHeader>
                <CardContent className="flex flex-col items-center gap-4 py-6">

                    {status === 'verifying' && (
                        <>
                            <Loader2 className="h-12 w-12 text-blue-600 animate-spin" />
                            <p className="text-gray-600">Verifying your email...</p>
                        </>
                    )}

                    {status === 'success' && (
                        <>
                            <CheckCircle className="h-12 w-12 text-green-600" />
                            <div>
                                <h3 className="text-lg font-semibold text-green-700">Verified!</h3>
                                <p className="text-gray-600">Redirecting you to dashboard...</p>
                            </div>
                            <Button asChild className="mt-2">
                                <Link href="/dashboard">Go to Dashboard</Link>
                            </Button>
                        </>
                    )}

                    {status === 'error' && (
                        <>
                            <XCircle className="h-12 w-12 text-red-600" />
                            <div>
                                <h3 className="text-lg font-semibold text-red-700">Verification Failed</h3>
                                <p className="text-gray-600">{message}</p>
                            </div>
                            <Button asChild variant="secondary" className="mt-2">
                                <Link href="/">Back to Home</Link>
                            </Button>
                        </>
                    )}

                </CardContent>
            </Card>
        </div>
    );
}

export default function VerifyEmailPage() {
    return (
        <Suspense fallback={<div className="flex justify-center p-10">Loading...</div>}>
            <VerifyContent />
        </Suspense>
    );
}