import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Button,
    Paper,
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
    Chip,
    IconButton,
    Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface Invoice {
    id: string;
    invoiceNumber: string;
    amount: number;
    dueDate: string;
    status: string;
    invoiceDate: string;
    customerId?: string;
}

export default function Invoices() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [invoices, setInvoices] = useState<Invoice[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);
    const [formData, setFormData] = useState({
        invoiceNumber: '',
        amount: '',
        dueDate: '',
        invoiceDate: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchInvoices();
    }, []);

    const fetchInvoices = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/invoices', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setInvoices(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            console.error('Failed to load invoices', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpen = (invoice?: Invoice) => {
        if (invoice) {
            setEditingInvoice(invoice);
            setFormData({
                invoiceNumber: invoice.invoiceNumber,
                amount: invoice.amount.toString(),
                dueDate: invoice.dueDate.split('T')[0],
                invoiceDate: invoice.invoiceDate.split('T')[0],
            });
        } else {
            setEditingInvoice(null);
            setFormData({
                invoiceNumber: '',
                amount: '',
                dueDate: '',
                invoiceDate: new Date().toISOString().split('T')[0],
            });
        }
        setOpenDialog(true);
    };

    const handleClose = () => {
        setOpenDialog(false);
        setEditingInvoice(null);
        setError('');
    };

    const handleSubmit = async () => {
        try {
            const url = editingInvoice
                ? `http://localhost:3000/api/invoices/${editingInvoice.id}`
                : 'http://localhost:3000/api/invoices';

            const response = await fetch(url, {
                method: editingInvoice ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    invoiceNumber: formData.invoiceNumber,
                    amount: parseFloat(formData.amount),
                    dueDate: formData.dueDate,
                    invoiceDate: formData.invoiceDate,
                }),
            });

            if (response.ok) {
                setSuccess(editingInvoice ? 'Invoice updated!' : 'Invoice created!');
                handleClose();
                fetchInvoices();
            } else {
                const data = await response.json();
                setError(data.error || 'Failed to save invoice');
            }
        } catch (err) {
            setError('Failed to save invoice');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this invoice?')) return;

        try {
            const response = await fetch(`http://localhost:3000/api/invoices/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                setSuccess('Invoice deleted!');
                fetchInvoices();
            }
        } catch (err) {
            setError('Failed to delete invoice');
        }
    };

    if (loading) return <LoadingSpinner />;

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography variant="h4">Invoices</Typography>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpen()}
                >
                    Create Invoice
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

            <Paper>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Invoice #</TableCell>
                                <TableCell>Date</TableCell>
                                <TableCell align="right">Amount</TableCell>
                                <TableCell>Due Date</TableCell>
                                <TableCell>Status</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {Array.isArray(invoices) && invoices.map((invoice) => (
                                <TableRow key={invoice.id}>
                                    <TableCell>{invoice.invoiceNumber}</TableCell>
                                    <TableCell>{invoice.invoiceDate ? new Date(invoice.invoiceDate).toLocaleDateString() : '-'}</TableCell>
                                    <TableCell align="right">₹{invoice.amount?.toLocaleString() || '0'}</TableCell>
                                    <TableCell>{invoice.dueDate ? new Date(invoice.dueDate).toLocaleDateString() : '-'}</TableCell>
                                    <TableCell>
                                        <Chip
                                            label={invoice.status}
                                            color={
                                                invoice.status === 'PAID' ? 'success' :
                                                    invoice.status === 'PENDING' ? 'warning' : 'default'
                                            }
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton size="small" onClick={() => handleOpen(invoice)}>
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton size="small" onClick={() => handleDelete(invoice.id)}>
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {(!Array.isArray(invoices) || invoices.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={6} align="center">
                                        No invoices yet. Click "Create Invoice" to add one.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>{editingInvoice ? 'Edit Invoice' : 'Create Invoice'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            fullWidth
                            label="Invoice Number"
                            value={formData.invoiceNumber}
                            onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                        />
                        <TextField
                            fullWidth
                            label="Amount"
                            type="number"
                            value={formData.amount}
                            onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                        />
                        <TextField
                            fullWidth
                            label="Invoice Date"
                            type="date"
                            value={formData.invoiceDate}
                            onChange={(e) => setFormData({ ...formData, invoiceDate: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                        />
                        <TextField
                            fullWidth
                            label="Due Date"
                            type="date"
                            value={formData.dueDate}
                            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingInvoice ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
