// app/admin/agencies/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Agency } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, MoreHorizontal, CheckCircle, XCircle, Power, PowerOff, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function AdminAgenciesPage() {
    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [processing, setProcessing] = useState<number | null>(null);

    const fetchAgencies = async () => {
        setLoading(true);
        try {
            // Fetch ALL agencies, not just pending ones
            const response = await adminApi.getAgencies();
            setAgencies(response.data.data); // Assuming paginated or array response
        } catch (error) {
            toast.error('Failed to load agencies');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAgencies();
    }, []);

    const handleStatusChange = async (agencyId: number, currentStatus: string) => {
        setProcessing(agencyId);
        try {
            if (currentStatus === 'active') {
                if (!confirm('Are you sure you want to suspend this agency? They will not be able to sell tickets.')) return;
                await adminApi.suspendAgency(agencyId, 'Suspended by admin');
                toast.success('Agency suspended');
            } else {
                await adminApi.activateAgency(agencyId);
                toast.success('Agency activated');
            }
            fetchAgencies();
        } catch (error) {
            toast.error('Failed to change status');
        } finally {
            setProcessing(null);
        }
    };

    // Filter agencies based on search input
    const filteredAgencies = agencies.filter(a =>
        a.company_name.toLowerCase().includes(search.toLowerCase()) ||
        a.license_number?.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold text-gray-900">Manage Agencies</h1>

                <div className="relative w-full sm:w-72">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                        placeholder="Search by name or license..."
                        className="pl-9"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
            </div>

            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-12 flex justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                        </div>
                    ) : filteredAgencies.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">
                            No agencies found matching your criteria.
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Company Name</TableHead>
                                        <TableHead>License</TableHead>
                                        <TableHead>Verification</TableHead>
                                        <TableHead>System Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredAgencies.map((agency) => (
                                        <TableRow key={agency.id}>
                                            <TableCell className="font-medium text-gray-900">
                                                {agency.company_name}
                                                <div className="text-xs text-gray-500 font-normal mt-0.5">{agency.email}</div>
                                            </TableCell>
                                            <TableCell className="font-mono text-sm">{agency.license_number}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={
                                                    agency.verification_status === 'approved' ? 'border-green-200 text-green-700 bg-green-50' :
                                                        agency.verification_status === 'rejected' ? 'border-red-200 text-red-700 bg-red-50' :
                                                            'border-yellow-200 text-yellow-700 bg-yellow-50'
                                                }>
                                                    {agency.verification_status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                <Badge className={
                                                    agency.status === 'active' ? 'bg-green-600' : 'bg-gray-500'
                                                }>
                                                    {agency.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0" disabled={processing === agency.id}>
                                                            {processing === agency.id ? (
                                                                <Loader2 className="h-4 w-4 animate-spin" />
                                                            ) : (
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            )}
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                        <DropdownMenuSeparator />

                                                        {agency.verification_status === 'approved' && (
                                                            <DropdownMenuItem
                                                                onClick={() => handleStatusChange(agency.id, agency.status || 'inactive')}
                                                                className={agency.status === 'active' ? 'text-red-600' : 'text-green-600'}
                                                            >
                                                                {agency.status === 'active' ? (
                                                                    <><PowerOff className="h-4 w-4 mr-2" /> Suspend Agency</>
                                                                ) : (
                                                                    <><Power className="h-4 w-4 mr-2" /> Activate Agency</>
                                                                )}
                                                            </DropdownMenuItem>
                                                        )}
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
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