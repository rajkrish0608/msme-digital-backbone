import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Card,
    CardContent,
    Tabs,
    Tab,
} from '@mui/material';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface LedgerEntry {
    id: string;
    date: string;
    account: string;
    debit: number;
    credit: number;
    description: string;
}

interface TrialBalance {
    account: string;
    debit: number;
    credit: number;
}

export default function Ledger() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [entries, setEntries] = useState<LedgerEntry[]>([]);
    const [trialBalance, setTrialBalance] = useState<TrialBalance[]>([]);
    const [tabValue, setTabValue] = useState(0);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [entriesRes, balanceRes] = await Promise.all([
                fetch('http://localhost:3000/api/ledger/entries', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch('http://localhost:3000/api/ledger/trial-balance', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            if (entriesRes.ok) {
                const data = await entriesRes.json();
                setEntries(Array.isArray(data) ? data : data.data || []);
            }

            if (balanceRes.ok) {
                const data = await balanceRes.json();
                setTrialBalance(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            console.error('Failed to load ledger data', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    // Calculate totals safely
    const totalDebit = Array.isArray(trialBalance) ? trialBalance.reduce((sum, item) => sum + item.debit, 0) : 0;
    const totalCredit = Array.isArray(trialBalance) ? trialBalance.reduce((sum, item) => sum + item.credit, 0) : 0;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Automated Ledger
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                View your automated bookkeeping entries and trial balance
            </Typography>

            <Paper sx={{ mb: 3 }}>
                <Tabs value={tabValue} onChange={(_, v) => setTabValue(v)}>
                    <Tab label="Ledger Entries" />
                    <Tab label="Trial Balance" />
                </Tabs>
            </Paper>

            {tabValue === 0 && (
                <Paper sx={{ p: 3 }}>
                    <Typography variant="h6" gutterBottom>
                        Recent Ledger Entries
                    </Typography>
                    <TableContainer>
                        <Table>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Date</TableCell>
                                    <TableCell>Account</TableCell>
                                    <TableCell>Description</TableCell>
                                    <TableCell align="right">Debit</TableCell>
                                    <TableCell align="right">Credit</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {Array.isArray(entries) && entries.map((entry) => (
                                    <TableRow key={entry.id}>
                                        <TableCell>{new Date(entry.date).toLocaleDateString()}</TableCell>
                                        <TableCell>{entry.account}</TableCell>
                                        <TableCell>{entry.description}</TableCell>
                                        <TableCell align="right">
                                            {entry.debit > 0 ? `₹${entry.debit.toLocaleString()}` : '-'}
                                        </TableCell>
                                        <TableCell align="right">
                                            {entry.credit > 0 ? `₹${entry.credit.toLocaleString()}` : '-'}
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {(!Array.isArray(entries) || entries.length === 0) && (
                                    <TableRow>
                                        <TableCell colSpan={5} align="center">
                                            No ledger entries available
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Paper>
            )}

            {tabValue === 1 && (
                <Grid container spacing={3}>
                    <Grid item xs={12}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Trial Balance
                            </Typography>
                            <TableContainer>
                                <Table>
                                    <TableHead>
                                        <TableRow>
                                            <TableCell>Account</TableCell>
                                            <TableCell align="right">Debit</TableCell>
                                            <TableCell align="right">Credit</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {Array.isArray(trialBalance) && trialBalance.map((item, index) => (
                                            <TableRow key={index}>
                                                <TableCell>{item.account}</TableCell>
                                                <TableCell align="right">
                                                    {item.debit > 0 ? `₹${item.debit.toLocaleString()}` : '-'}
                                                </TableCell>
                                                <TableCell align="right">
                                                    {item.credit > 0 ? `₹${item.credit.toLocaleString()}` : '-'}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                        <TableRow sx={{ bgcolor: 'grey.100' }}>
                                            <TableCell><strong>Total</strong></TableCell>
                                            <TableCell align="right">
                                                <strong>₹{totalDebit.toLocaleString()}</strong>
                                            </TableCell>
                                            <TableCell align="right">
                                                <strong>₹{totalCredit.toLocaleString()}</strong>
                                            </TableCell>
                                        </TableRow>
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </Paper>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Total Debits
                                </Typography>
                                <Typography variant="h5">
                                    ₹{totalDebit.toLocaleString()}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Total Credits
                                </Typography>
                                <Typography variant="h5">
                                    ₹{totalCredit.toLocaleString()}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}
        </Box>
    );
}
