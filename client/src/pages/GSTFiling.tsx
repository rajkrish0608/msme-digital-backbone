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
    Alert,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
} from '@mui/material';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface GSTReturn {
    period: string;
    sales: number;
    purchases: number;
    outputGST: number;
    inputGST: number;
    netGST: number;
    status: string;
}

interface Filing {
    id: string;
    period: string;
    status: string;
    filedAt: string;
}

export default function GSTFiling() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [gstReturn, setGstReturn] = useState<GSTReturn | null>(null);
    const [filings, setFilings] = useState<Filing[]>([]);
    const [openPreview, setOpenPreview] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [returnRes, filingsRes] = await Promise.all([
                fetch('http://localhost:3000/api/gst-filing/preview', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch('http://localhost:3000/api/gst-filing/history', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            if (returnRes.ok) {
                const data = await returnRes.json();
                setGstReturn(data);
            }

            if (filingsRes.ok) {
                const data = await filingsRes.json();
                setFilings(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            setError('Failed to load GST data');
        } finally {
            setLoading(false);
        }
    };

    const handleValidate = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/gst-filing/validate', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ period: gstReturn?.period }),
            });

            if (response.ok) {
                const data = await response.json();
                if (data.valid) {
                    setSuccess('GST return validated successfully!');
                    setOpenPreview(true);
                } else {
                    setError(`Validation failed: ${data.errors.join(', ')}`);
                }
            }
        } catch (err) {
            setError('Failed to validate GST return');
        }
    };

    const handleFile = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/gst-filing/file', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ period: gstReturn?.period }),
            });

            if (response.ok) {
                setSuccess('GST return filed successfully!');
                setOpenPreview(false);
                fetchData();
            } else {
                setError('Failed to file GST return');
            }
        } catch (err) {
            setError('Failed to file GST return');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                GST Filing Assistant
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                Preview, validate, and file your GST returns
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <Grid container spacing={3}>
                {/* Current Period */}
                {gstReturn && (
                    <Grid item xs={12}>
                        <Paper sx={{ p: 3 }}>
                            <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
                                <Typography variant="h6">
                                    GST Return - {gstReturn.period}
                                </Typography>
                                <Chip
                                    label={gstReturn.status}
                                    color={gstReturn.status === 'FILED' ? 'success' : 'warning'}
                                />
                            </Box>

                            <Grid container spacing={3}>
                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined">
                                        <CardContent>
                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                Total Sales
                                            </Typography>
                                            <Typography variant="h5">
                                                ₹{gstReturn.sales.toLocaleString()}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                Output GST: ₹{gstReturn.outputGST.toLocaleString()}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12} md={6}>
                                    <Card variant="outlined">
                                        <CardContent>
                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                Total Purchases
                                            </Typography>
                                            <Typography variant="h5">
                                                ₹{gstReturn.purchases.toLocaleString()}
                                            </Typography>
                                            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                                                Input GST: ₹{gstReturn.inputGST.toLocaleString()}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>

                                <Grid item xs={12}>
                                    <Card variant="outlined" sx={{ bgcolor: 'primary.light' }}>
                                        <CardContent>
                                            <Typography variant="body2" color="text.secondary" gutterBottom>
                                                Net GST Payable
                                            </Typography>
                                            <Typography variant="h4" color="primary.dark">
                                                ₹{gstReturn.netGST.toLocaleString()}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>

                            {gstReturn.status !== 'FILED' && (
                                <Box sx={{ mt: 3, display: 'flex', gap: 2 }}>
                                    <Button variant="outlined" onClick={handleValidate}>
                                        Validate Return
                                    </Button>
                                    <Button variant="contained" onClick={() => setOpenPreview(true)}>
                                        Preview & File
                                    </Button>
                                </Box>
                            )}
                        </Paper>
                    </Grid>
                )}

                {/* Filing History */}
                <Grid item xs={12}>
                    <Paper sx={{ p: 3 }}>
                        <Typography variant="h6" gutterBottom>
                            Filing History
                        </Typography>
                        <TableContainer>
                            <Table>
                                <TableHead>
                                    <TableRow>
                                        <TableCell>Period</TableCell>
                                        <TableCell>Status</TableCell>
                                        <TableCell>Filed Date</TableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {Array.isArray(filings) && filings.map((filing) => (
                                        <TableRow key={filing.id}>
                                            <TableCell>{filing.period}</TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={filing.status}
                                                    color={filing.status === 'FILED' ? 'success' : 'warning'}
                                                    size="small"
                                                />
                                            </TableCell>
                                            <TableCell>
                                                {new Date(filing.filedAt).toLocaleDateString()}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                    {(!Array.isArray(filings) || filings.length === 0) && (
                                        <TableRow>
                                            <TableCell colSpan={3} align="center">
                                                No filing history available
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Paper>
                </Grid>
            </Grid>

            {/* Preview Dialog */}
            <Dialog open={openPreview} onClose={() => setOpenPreview(false)} maxWidth="md" fullWidth>
                <DialogTitle>GST Return Preview</DialogTitle>
                <DialogContent>
                    {gstReturn && (
                        <Box sx={{ pt: 2 }}>
                            <Alert severity="info" sx={{ mb: 2 }}>
                                Please review the details before filing
                            </Alert>
                            <Typography variant="body2" gutterBottom>
                                Period: {gstReturn.period}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                Sales: ₹{gstReturn.sales.toLocaleString()}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                Purchases: ₹{gstReturn.purchases.toLocaleString()}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                Output GST: ₹{gstReturn.outputGST.toLocaleString()}
                            </Typography>
                            <Typography variant="body2" gutterBottom>
                                Input GST: ₹{gstReturn.inputGST.toLocaleString()}
                            </Typography>
                            <Typography variant="h6" sx={{ mt: 2 }}>
                                Net GST Payable: ₹{gstReturn.netGST.toLocaleString()}
                            </Typography>
                        </Box>
                    )}
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => setOpenPreview(false)}>Cancel</Button>
                    <Button onClick={handleFile} variant="contained">
                        File Return
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
