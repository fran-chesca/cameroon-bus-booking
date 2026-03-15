// app/admin/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, Bus, FileCheck, DollarSign } from 'lucide-react';
import { formatCurrency } from '@/lib/utils';

export default function AdminDashboardPage() {
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true); // <--- Defined here!

    useEffect(() => {
        const fetchStats = async () => {
            try {
                // Ensure this matches your API route (/admin/dashboard or /admin)
                const response = await adminApi.getDashboard();
                setStats(response.data.data.statistics);
            } catch (error) {
                console.error('Failed to fetch admin stats');
            } finally {
                setLoading(false); // <--- Used here
            }
        };
        fetchStats();
    }, []);

    const cards = [
        {
            title: 'Total Revenue',
            value: stats?.total_revenue ? formatCurrency(stats.total_revenue) : '0 XAF',
            icon: DollarSign,
            color: 'text-green-600',
            bg: 'bg-green-100'
        },
        {
            title: 'Total Bookings',
            value: stats?.total_bookings || 0,
            icon: FileCheck,
            color: 'text-blue-600',
            bg: 'bg-blue-100'
        },
        {
            title: 'Agencies',
            value: stats?.total_agencies || 0,
            icon: Bus,
            color: 'text-purple-600',
            bg: 'bg-purple-100'
        },
        {
            title: 'Pending Agencies',
            value: stats?.pending_agencies || 0,
            icon: Users,
            color: 'text-orange-600',
            bg: 'bg-orange-100'
        },
    ];

    return (
        <div className="space-y-8">
            <h1 className="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {loading ? (
                    [...Array(4)].map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)
                ) : (
                    cards.map((card, index) => (
                        <Card key={index} className="hover:shadow-md transition-shadow">
                            <CardContent className="p-6 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">{card.title}</p>
                                    <h3 className="text-2xl font-bold mt-1">{card.value}</h3>
                                </div>
                                <div className={`p-3 rounded-full ${card.bg}`}>
                                    <card.icon className={`h-6 w-6 ${card.color}`} />
                                </div>
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>
        </div>
    );
}