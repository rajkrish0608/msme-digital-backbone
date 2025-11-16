import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Card,
    CardContent,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
} from '@mui/material';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface GSTSummary {
    totalSales: number;
    totalPurchases: number;
    outputGST: number;
    inputGST: number;
    netGST: number;
    period: string;
}

interface GSTTransaction {
    id: string;
    type: string;
    amount: number;
    gstAmount: number;
    date: string;
    description: string;
}

export default function GSTOverview() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState<GSTSummary | null>(null);
    const [transactions, setTransactions] = useState<GSTTransaction[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/gst/overview', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setSummary(data.summary || data);
                setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
            }
        } catch (err) {
            console.error('Failed to load GST data', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                GST Overview
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                Summary of your GST transactions and liabilities
            </Typography>

            {summary && (
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Total Sales
                                </Typography>
                                <Typography variant="h5">
                                    ₹{summary.totalSales?.toLocaleString() || '0'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                    Output GST: ₹{summary.outputGST?.toLocaleString() || '0'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Total Purchases
                                </Typography>
                                <Typography variant="h5">
                                    ₹{summary.totalPurchases?.toLocaleString() || '0'}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                    Input GST: ₹{summary.inputGST?.toLocaleString() || '0'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12}>
                        <Card sx={{ bgcolor: 'primary.light' }}>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Net GST Payable
                                </Typography>
                                <Typography variant="h4" color="primary.dark">
                                    ₹{summary.netGST?.toLocaleString() || '0'}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                    Period: {summary.period || 'Current Month'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            <Paper>
                <Box sx={{ p: 2 }}>
                    <Typography variant="h6" gutterBottom>
                        Recent GST Transactions
                    </Typography>
                </Box>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Date</TableCell>
                                <TableCell>Type</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell align="right">Amount</TableCell>
                                <TableCell align="right">GST Amount</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {Array.isArray(transactions) && transactions.map((txn) => (
                                <TableRow key={txn.id}>
                                    <TableCell>{txn.date ? new Date(txn.date).toLocaleDateString() : '-'}</TableCell>
                                    <TableCell>{txn.type || '-'}</TableCell>
                                    <TableCell>{txn.description || '-'}</TableCell>
                                    <TableCell align="right">₹{txn.amount?.toLocaleString() || '0'}</TableCell>
                                    <TableCell align="right">₹{txn.gstAmount?.toLocaleString() || '0'}</TableCell>
                                </TableRow>
                            ))}
                            {(!Array.isArray(transactions) || transactions.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">
                                        No GST transactions yet. Create invoices and expenses to see GST data.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>
        </Box>
    );
}
