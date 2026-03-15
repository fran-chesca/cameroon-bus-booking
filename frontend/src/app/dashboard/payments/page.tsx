// app/dashboard/payments/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { paymentsApi } from '@/lib/api';
import { Payment } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { format } from 'date-fns';
import { fr, enUS } from 'date-fns/locale';
import { formatCurrency, getStatusColor } from '@/lib/utils';
import { CreditCard, Search } from 'lucide-react';

export default function PaymentsPage() {
    const { language } = useLanguage();
    const [payments, setPayments] = useState<Payment[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPayments = async () => {
            try {
                const response = await paymentsApi.getHistory();
                setPayments(response.data.data);
            } catch (error) {
                console.error('Failed to fetch payments');
            } finally {
                setLoading(false);
            }
        };
        fetchPayments();
    }, []);

    const dateLocale = language === 'fr' ? fr : enUS;

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-gray-900">
                    {language === 'fr' ? 'Historique des Paiements' : 'Payment History'}
                </h1>
                <p className="text-gray-500">
                    {language === 'fr' ? 'Voir toutes vos transactions' : 'View all your transactions'}
                </p>
            </div>

            <Card className="border-gray-200 shadow-sm overflow-hidden">
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-4 space-y-4">
                            {[...Array(5)].map((_, i) => (
                                <Skeleton key={i} className="h-12 w-full rounded-lg" />
                            ))}
                        </div>
                    ) : payments.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-16 text-center bg-gray-50/50">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                                <CreditCard className="h-8 w-8 text-gray-400" />
                            </div>
                            <h3 className="text-lg font-medium text-gray-900 mb-1">
                                {language === 'fr' ? 'Aucun paiement trouvé' : 'No payments found'}
                            </h3>
                            <p className="text-gray-500 max-w-sm">
                                {language === 'fr'
                                    ? 'Vous n\'avez pas encore effectué de transaction.'
                                    : 'You haven\'t made any transactions yet.'}
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-gray-50">
                                    <TableRow>
                                        <TableHead className="font-semibold">{language === 'fr' ? 'Date' : 'Date'}</TableHead>
                                        <TableHead className="font-semibold">{language === 'fr' ? 'Référence' : 'Reference'}</TableHead>
                                        <TableHead className="font-semibold">{language === 'fr' ? 'Méthode' : 'Method'}</TableHead>
                                        <TableHead className="font-semibold">{language === 'fr' ? 'Montant' : 'Amount'}</TableHead>
                                        <TableHead className="font-semibold">{language === 'fr' ? 'Statut' : 'Status'}</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {payments.map((payment) => (
                                        <TableRow key={payment.id} className="hover:bg-gray-50/50 transition-colors">
                                            <TableCell className="text-gray-600">
                                                {payment.created_at
                                                    ? format(new Date(payment.created_at), 'dd MMM yyyy, HH:mm', { locale: dateLocale })
                                                    : 'N/A'
                                                }
                                            </TableCell>
                                            <TableCell className="font-mono text-xs font-medium text-gray-500">
                                                {payment.payment_reference}
                                            </TableCell>
                                            <TableCell className="capitalize text-gray-700 font-medium">
                                                {payment.payment_method.replace('_', ' ')}
                                            </TableCell>
                                            <TableCell className="font-bold text-gray-900">
                                                {formatCurrency(payment.amount)}
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={getStatusColor(payment.status)}>
                                                    {payment.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}