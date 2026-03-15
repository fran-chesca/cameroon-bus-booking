// app/admin/verifications/page.tsx

'use client';

import { useEffect, useState } from 'react';
import { adminApi } from '@/lib/api';
import { Agency } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import toast from 'react-hot-toast';

export default function AgencyVerificationsPage() {
    const [agencies, setAgencies] = useState<Agency[]>([]);
    const [loading, setLoading] = useState(true);
    const [processing, setProcessing] = useState<number | null>(null);

    // Modal States
    const [approveModalOpen, setApproveModalOpen] = useState(false);
    const [rejectModalOpen, setRejectModalOpen] = useState(false);
    const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null);
    const [rejectReason, setRejectReason] = useState('');

    const fetchPending = async () => {
        setLoading(true);
        try {
            const response = await adminApi.getPendingAgencies();
            setAgencies(response.data.data);
        } catch (error) {
            toast.error('Failed to load pending agencies');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPending();
    }, []);

    // Open Modals
    const openApproveModal = (agency: Agency) => {
        setSelectedAgency(agency);
        setApproveModalOpen(true);
    };

    const openRejectModal = (agency: Agency) => {
        setSelectedAgency(agency);
        setRejectReason('');
        setRejectModalOpen(true);
    };

    // Actions
    const handleApprove = async () => {
        if (!selectedAgency) return;

        setProcessing(selectedAgency.id);
        try {
            await adminApi.approveAgency(selectedAgency.id);
            toast.success(`${selectedAgency.company_name} Approved`);
            fetchPending();
            setApproveModalOpen(false);
        } catch (error) {
            toast.error('Failed to approve');
        } finally {
            setProcessing(null);
        }
    };

    const handleReject = async () => {
        if (!selectedAgency || !rejectReason.trim()) {
            toast.error('Please provide a reason');
            return;
        }

        setProcessing(selectedAgency.id);
        try {
            await adminApi.rejectAgency(selectedAgency.id, rejectReason);
            toast.success(`${selectedAgency.company_name} Rejected`);
            fetchPending();
            setRejectModalOpen(false);
        } catch (error) {
            toast.error('Failed to reject');
        } finally {
            setProcessing(null);
        }
    };

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Pending Verifications</h1>

            <Card>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="p-8 text-center flex justify-center">
                            <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
                        </div>
                    ) : agencies.length === 0 ? (
                        <div className="p-12 text-center text-gray-500">No pending verifications</div>
                    ) : (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Agency Name</TableHead>
                                    <TableHead>License</TableHead>
                                    <TableHead>City</TableHead>
                                    <TableHead>Phone</TableHead>
                                    <TableHead>Date Applied</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {agencies.map((agency) => (
                                    <TableRow key={agency.id}>
                                        <TableCell className="font-medium">{agency.company_name}</TableCell>
                                        <TableCell>{agency.license_number}</TableCell>
                                        <TableCell>{agency.city}</TableCell>
                                        <TableCell>{agency.phone}</TableCell>
                                        <TableCell>{new Date(agency.created_at || '').toLocaleDateString()}</TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    size="sm"
                                                    className="bg-green-600 hover:bg-green-700"
                                                    onClick={() => openApproveModal(agency)}
                                                >
                                                    <CheckCircle className="h-4 w-4 mr-1" />
                                                    Approve
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="destructive"
                                                    onClick={() => openRejectModal(agency)}
                                                >
                                                    <XCircle className="h-4 w-4 mr-1" />
                                                    Reject
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
            </Card>

            {/* Approve Modal */}
            <Dialog open={approveModalOpen} onOpenChange={setApproveModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Approve Agency</DialogTitle>
                        <DialogDescription>
                            Are you sure you want to approve <strong>{selectedAgency?.company_name}</strong>?
                            They will immediately gain access to their dashboard.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setApproveModalOpen(false)}>Cancel</Button>
                        <Button
                            className="bg-green-600 hover:bg-green-700"
                            onClick={handleApprove}
                            disabled={!!processing}
                        >
                            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Approval'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Reject Modal */}
            <Dialog open={rejectModalOpen} onOpenChange={setRejectModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Reject Agency</DialogTitle>
                        <DialogDescription>
                            Please provide a reason for rejecting <strong>{selectedAgency?.company_name}</strong>.
                            This will be sent to the agency.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="py-2">
                        <Label htmlFor="reason" className="mb-2 block">Rejection Reason</Label>
                        <Input
                            id="reason"
                            placeholder="e.g. Invalid license document..."
                            value={rejectReason}
                            onChange={(e) => setRejectReason(e.target.value)}
                        />
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setRejectModalOpen(false)}>Cancel</Button>
                        <Button
                            variant="destructive"
                            onClick={handleReject}
                            disabled={!!processing || !rejectReason.trim()}
                        >
                            {processing ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Confirm Rejection'}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}