import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Button,
    Card,
    CardContent,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Alert,
} from '@mui/material';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface Invoice {
    id: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    status: string;
}

interface FactoringApplication {
    id: string;
    invoiceId: string;
    requestedAmount: number;
    advanceRate: number;
    fee: number;
    status: string;
    createdAt: string;
}

export default function Factoring() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [applications, setApplications] = useState<FactoringApplication[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
    const [requestedAmount, setRequestedAmount] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [invoicesRes, applicationsRes] = await Promise.all([
                fetch('http://localhost:3000/api/invoices', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch('http://localhost:3000/api/factoring/applications', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            if (invoicesRes.ok) {
                const data = await invoicesRes.json();
                const invoicesArray = Array.isArray(data) ? data : data.data || [];
                setInvoices(invoicesArray.filter((inv: Invoice) => inv.status === 'PENDING'));
            }

            if (applicationsRes.ok) {
                const data = await applicationsRes.json();
                setApplications(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            setError('Failed to load data');
        } finally {
            setLoading(false);
        }
    };

    const handleApply = (invoice: Invoice) => {
        setSelectedInvoice(invoice);
        setRequestedAmount(invoice.amount.toString());
        setOpenDialog(true);
    };

    const handleSubmit = async () => {
        if (!selectedInvoice) return;

        try {
            const response = await fetch('http://localhost:3000/api/factoring/apply', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    invoiceId: selectedInvoice.id,
                    requestedAmount: parseFloat(requestedAmount),
                }),
            });

            if (response.ok) {
                setSuccess('Factoring application submitted successfully!');
                setOpenDialog(false);
                fetchData();
            } else {
                const data = await response.json();
                setError(data.error || 'Failed to submit application');
            }
        } catch (err) {
            setError('Failed to submit application');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Invoice Factoring
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                Get immediate cash flow by factoring your pending invoices
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <Grid container spacing={3}>
                {/* Available Invoices */}
                <Grid item xs={12} md={7}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Available Invoices for Factoring
                        </Typography>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Invoice #</TableCell>
                                        <TableCell align="right">Amount</TableCell>
                                        <TableCell>Due Date</TableCell>
                                        <TableCell align="center">Action</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {Array.isArray(invoices) && invoices.map((invoice) => (
                                        <TableRow key={invoice.id}>
                                            <TableCell>{invoice.invoiceNumber}</TableCell>
                                            <TableCell align="right">₹{invoice.amount.toLocaleString()}</TableCell>
                                            <TableCell>{new Date(invoice.dueDate).toLocaleDateString()}</TableCell>
                                            <TableCell align="center">
                                                <Button
                                                    variant="contained"
                                                    size="small"
                                                    onClick={() => handleApply(invoice)}
                                                >
                                                    Apply
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {(!Array.isArray(invoices) || invoices.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">
                                                No pending invoices available
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>

                {/* Applications */}
                <Grid item xs={12} md={5}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Your Applications
                        </Typography>
                        {Array.isArray(applications) && applications.map((app) => (
                            <Card key={app.id} sx={{ mb: 2 }}>
                                <CardContent>
                                    <Box display="flex" justifyContent="space-between" alignItems="center">
                                        <Typography variant="body2" color="text.secondary">
                                            {new Date(app.createdAt).toLocaleDateString()}
                                        </Typography>
                                        <Chip
                                            label={app.status}
                                            color={
                                                app.status === 'APPROVED'
                                                    ? 'success'
                                                    : app.status === 'PENDING'
                                                        ? 'warning'
                                                        : 'error'
                                            }
                                            size="small"
                                        />
                                    </Box>
                                    <Typography variant="h6" sx={{ mt: 1 }}>
                                        ₹{app.requestedAmount.toLocaleString()}
                                    </Typography>
                                    <Typography variant="body2" color="text.secondary">
                                        Advance Rate: {app.advanceRate}% • Fee: ₹{app.fee}
                                    </Typography>
                                </CardContent>
                            </Card>
                        ))}
                        {(!Array.isArray(applications) || applications.length === 0) && (
                            <Typography variant="body2" color="text.secondary">
                                No applications yet
                            </Typography>
                        )}
                    </Paper>
                </Grid>
            </Grid>

            {/* Application Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Apply for Invoice Factoring</DialogTitle>
                <DialogContent>
                    {selectedInvoice && (
                        <Box sx={{ pt: 2 }}>
                            <Typography variant="body2" gutterBottom>
                                Invoice: {selectedInvoice.invoiceNumber}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                Total Amount: ₹{selectedInvoice.amount.toLocaleString()}
                            </Typography>
                            <TextField
                                fullWidth
                                label="Requested Amount"
                                type="number"
                                value={requestedAmount}
                                onChange={(e) => setRequestedAmount(e.target.value)}
                                sx={{ mt: 2 }}
                            />
                            <Alert severity="info" sx={{ mt: 2 }}>
                                Typical advance rate: 80-90% of invoice value
                            </Alert>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        Submit Application
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
