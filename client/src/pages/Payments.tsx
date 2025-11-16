import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Button,
    TextField,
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
    Alert,
} from '@mui/material';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface Payment {
    id: string;
    amount: number;
    upiId: string;
    status: string;
    createdAt: string;
}

export default function Payments() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [amount, setAmount] = useState('');
    const [upiId, setUpiId] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/payments/history', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                // Handle both direct array and wrapped response
                setPayments(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            console.error('Failed to load payments', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInitiate = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/payments/simulate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    amount: parseFloat(amount),
                    upiId,
                }),
            });

            if (response.ok) {
                setSuccess('Payment initiated successfully!');
                setOpenDialog(false);
                setAmount('');
                setUpiId('');
                fetchPayments();
            } else {
                const data = await response.json();
                setError(data.error || 'Failed to initiate payment');
            }
        } catch (err) {
            setError('Failed to initiate payment');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                UPI Payments
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                Simulate UPI payments and view transaction history
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                    <Card>
                        <CardContent>
                            <Typography variant="h6" gutterBottom>
                                Initiate Payment
                            </Typography>
                            <Button
                                variant="contained"
                                fullWidth
                                onClick={() => setOpenDialog(true)}
                            >
                                New Payment
                            </Button>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Payment History
                        </Typography>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Date</TableCell>
                                        <TableCell>UPI ID</TableCell>
                                        <TableCell align="right">Amount</TableCell>
                                        <TableCell align="center">Status</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {Array.isArray(payments) && payments.map((payment) => (
                                        <TableRow key={payment.id}>
                                            <TableCell>
                                                {new Date(payment.createdAt).toLocaleDateString()}
                                            </TableCell>
                                            <TableCell>{payment.upiId}</TableCell>
                                            <TableCell align="right">
                                                ₹{payment.amount.toLocaleString()}
                                            </TableCell>
                                            <TableCell align="center">
                                                <Chip
                                                    label={payment.status}
                                                    color={
                                                        payment.status === 'SUCCESS'
                                                            ? 'success'
                                                            : payment.status === 'PENDING'
                                                                ? 'warning'
                                                                : 'error'
                                                    }
                                                    size="small"
                                                />
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {(!Array.isArray(payments) || payments.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={4} align="center">
                                                No payment history available
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>
            </Grid>

            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Initiate UPI Payment</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <TextField
                            fullWidth
                            label="Amount"
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(e.target.value)}
                            sx={{ mb: 2 }}
                        />
                        <TextField
                            fullWidth
                            label="UPI ID"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                            placeholder="example@upi"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
                    <Button onClick={handleInitiate} variant="contained">
                        Initiate Payment
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
