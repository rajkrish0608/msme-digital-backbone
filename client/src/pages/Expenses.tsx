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
    MenuItem,
    IconButton,
    Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface Expense {
    id: string;
    description: string;
    amount: number;
    category: string;
    date: string;
}

const categories = ['Rent', 'Utilities', 'Salaries', 'Marketing', 'Supplies', 'Travel', 'Other'];

export default function Expenses() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [expenses, setExpenses] = useState<Expense[]>([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
    const [formData, setFormData] = useState({
        description: '',
        amount: '',
        category: 'Other',
        date: '',
    });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        fetchExpenses();
    }, []);

    const fetchExpenses = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/expenses', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setExpenses(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            console.error('Failed to load expenses', err);
        } finally {
            setLoading(false);
        }
    };

    const handleOpen = (expense?: Expense) => {
        if (expense) {
            setEditingExpense(expense);
            setFormData({
                description: expense.description,
                amount: expense.amount.toString(),
                category: expense.category,
                date: expense.date.split('T')[0],
            });
        } else {
            setEditingExpense(null);
            setFormData({
                description: '',
                amount: '',
                category: 'Other',
                date: new Date().toISOString().split('T')[0],
            });
        }
        setOpenDialog(true);
    };

    const handleClose = () => {
        setOpenDialog(false);
        setEditingExpense(null);
        setError('');
    };

    const handleSubmit = async () => {
        try {
            const url = editingExpense
                ? `http://localhost:3000/api/expenses/${editingExpense.id}`
                : 'http://localhost:3000/api/expenses';

            const response = await fetch(url, {
                method: editingExpense ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    description: formData.description,
                    amount: parseFloat(formData.amount),
                    category: formData.category,
                    date: formData.date,
                }),
            });

            if (response.ok) {
                setSuccess(editingExpense ? 'Expense updated!' : 'Expense added!');
                handleClose();
                fetchExpenses();
            } else {
                const data = await response.json();
                setError(data.error || 'Failed to save expense');
            }
        } catch (err) {
            setError('Failed to save expense');
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this expense?')) return;

        try {
            const response = await fetch(`http://localhost:3000/api/expenses/${id}`, {
                method: 'DELETE',
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                setSuccess('Expense deleted!');
                fetchExpenses();
            }
        } catch (err) {
            setError('Failed to delete expense');
        }
    };

    if (loading) return <LoadingSpinner />;

    const totalExpenses = Array.isArray(expenses) ? expenses.reduce((sum, exp) => sum + exp.amount, 0) : 0;

    return (
        <Box>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Box>
                    <Typography variant="h4">Expenses</Typography>
                    <Typography variant="body2" color="text.secondary">
                        Total: ₹{totalExpenses.toLocaleString()}
                    </Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={() => handleOpen()}
                >
                    Add Expense
                </Button>
            </Box>

            {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError('')}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess('')}>{success}</Alert>}

            <Paper>
                <TableContainer>
                    <Table>
                        <TableHead>
                            <TableRow>
                                <TableCell>Date</TableCell>
                                <TableCell>Description</TableCell>
                                <TableCell>Category</TableCell>
                                <TableCell align="right">Amount</TableCell>
                                <TableCell align="center">Actions</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {Array.isArray(expenses) && expenses.map((expense) => (
                                <TableRow key={expense.id}>
                                    <TableCell>{expense.date ? new Date(expense.date).toLocaleDateString() : '-'}</TableCell>
                                    <TableCell>{expense.description || '-'}</TableCell>
                                    <TableCell>{expense.category || '-'}</TableCell>
                                    <TableCell align="right">₹{expense.amount?.toLocaleString() || '0'}</TableCell>
                                    <TableCell align="center">
                                        <IconButton size="small" onClick={() => handleOpen(expense)}>
                                            <EditIcon />
                                        </IconButton>
                                        <IconButton size="small" onClick={() => handleDelete(expense.id)}>
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {(!Array.isArray(expenses) || expenses.length === 0) && (
                                <TableRow>
                                    <TableCell colSpan={5} align="center">
                                        No expenses yet. Click "Add Expense" to add one.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Paper>

            <Dialog open={openDialog} onClose={handleClose} maxWidth="sm" fullWidth>
                <DialogTitle>{editingExpense ? 'Edit Expense' : 'Add Expense'}</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            fullWidth
                            label="Description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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
                            select
                            label="Category"
                            value={formData.category}
                            onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        >
                            {categories.map((cat) => (
                                <MenuItem key={cat} value={cat}>
                                    {cat}
                                </MenuItem>
                            ))}
                        </TextField>
                        <TextField
                            fullWidth
                            label="Date"
                            type="date"
                            value={formData.date}
                            onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                            InputLabelProps={{ shrink: true }}
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClose}>Cancel</Button>
                    <Button onClick={handleSubmit} variant="contained">
                        {editingExpense ? 'Update' : 'Add'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}
