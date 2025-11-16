import { useState, useEffect } from 'react';
import {
    Box,
    Typography,
    Paper,
    Grid,
    Card,
    CardContent,
    LinearProgress,
    Chip,
    List,
    ListItem,
    ListItemText,
} from '@mui/material';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface CreditHealth {
    score: number;
    rating: string;
    factors: {
        paymentHistory: number;
        creditUtilization: number;
        businessAge: number;
        cashflow: number;
    };
    recommendations: string[];
    strengths: string[];
    weaknesses: string[];
}

export default function CreditHealth() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [health, setHealth] = useState<CreditHealth | null>(null);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/credit/health', {
                headers: { Authorization: `Bearer ${token}` },
            });

            if (response.ok) {
                const data = await response.json();
                setHealth(data);
            }
        } catch (err) {
            console.error('Failed to load credit health', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <LoadingSpinner />;

    const getScoreColor = (score: number) => {
        if (score >= 750) return 'success';
        if (score >= 650) return 'warning';
        return 'error';
    };

    const getRatingLabel = (rating: string) => {
        const labels: { [key: string]: string } = {
            EXCELLENT: 'Excellent',
            GOOD: 'Good',
            FAIR: 'Fair',
            POOR: 'Poor',
        };
        return labels[rating] || rating;
    };

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Credit Health
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                Your business credit score and financial health assessment
            </Typography>

            {health && (
                <Grid container spacing={3}>
                    {/* Credit Score */}
                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Credit Score
                                </Typography>
                                <Box display="flex" alignItems="center" justifyContent="center" sx={{ my: 3 }}>
                                    <Typography variant="h2" color={`${getScoreColor(health.score || 0)}.main`}>
                                        {health.score || 0}
                                    </Typography>
                                    <Typography variant="h4" color="text.secondary">
                                        /900
                                    </Typography>
                                </Box>
                                <Box display="flex" justifyContent="center">
                                    <Chip
                                        label={getRatingLabel(health.rating || 'FAIR')}
                                        color={getScoreColor(health.score || 0)}
                                    />
                                </Box>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Score Factors */}
                    <Grid item xs={12} md={8}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Score Breakdown
                            </Typography>

                            <Box sx={{ mb: 3 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Typography variant="body2">Payment History</Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {health.factors?.paymentHistory || 0}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={health.factors?.paymentHistory || 0}
                                    color={getScoreColor((health.factors?.paymentHistory || 0) * 9)}
                                    sx={{ height: 8, borderRadius: 1 }}
                                />
                            </Box>

                            <Box sx={{ mb: 3 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Typography variant="body2">Credit Utilization</Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {health.factors?.creditUtilization || 0}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={health.factors?.creditUtilization || 0}
                                    color={getScoreColor((health.factors?.creditUtilization || 0) * 9)}
                                    sx={{ height: 8, borderRadius: 1 }}
                                />
                            </Box>

                            <Box sx={{ mb: 3 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Typography variant="body2">Business Age</Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {health.factors?.businessAge || 0}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={health.factors?.businessAge || 0}
                                    color={getScoreColor((health.factors?.businessAge || 0) * 9)}
                                    sx={{ height: 8, borderRadius: 1 }}
                                />
                            </Box>

                            <Box>
                                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Typography variant="body2">Cashflow Health</Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {health.factors?.cashflow || 0}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={health.factors?.cashflow || 0}
                                    color={getScoreColor((health.factors?.cashflow || 0) * 9)}
                                    sx={{ height: 8, borderRadius: 1 }}
                                />
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Strengths */}
                    <Grid item xs={12} md={4}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom color="success.main">
                                Strengths
                            </Typography>
                            <List>
                                {Array.isArray(health.strengths) && health.strengths.map((strength, index) => (
                                    <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                                        <ListItemText
                                            primary={strength}
                                            primaryTypographyProps={{ variant: 'body2' }}
                                        />
                                    </ListItem>
                                ))}
                                {(!Array.isArray(health.strengths) || health.strengths.length === 0) && (
                                    <Typography variant="body2" color="text.secondary">
                                        Build your credit history to see strengths
                                    </Typography>
                                )}
                            </List>
                        </Paper>
                    </Grid>

                    {/* Weaknesses */}
                    <Grid item xs={12} md={4}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom color="error.main">
                                Areas to Improve
                            </Typography>
                            <List>
                                {Array.isArray(health.weaknesses) && health.weaknesses.map((weakness, index) => (
                                    <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                                        <ListItemText
                                            primary={weakness}
                                            primaryTypographyProps={{ variant: 'body2' }}
                                        />
                                    </ListItem>
                                ))}
                                {(!Array.isArray(health.weaknesses) || health.weaknesses.length === 0) && (
                                    <Typography variant="body2" color="text.secondary">
                                        No major weaknesses identified
                                    </Typography>
                                )}
                            </List>
                        </Paper>
                    </Grid>

                    {/* Recommendations */}
                    <Grid item xs={12} md={4}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom color="primary.main">
                                Recommendations
                            </Typography>
                            <List>
                                {Array.isArray(health.recommendations) && health.recommendations.map((rec, index) => (
                                    <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                                        <ListItemText
                                            primary={rec}
                                            primaryTypographyProps={{ variant: 'body2' }}
                                        />
                                    </ListItem>
                                ))}
                                {(!Array.isArray(health.recommendations) || health.recommendations.length === 0) && (
                                    <Typography variant="body2" color="text.secondary">
                                        Keep up the good work!
                                    </Typography>
                                )}
                            </List>
                        </Paper>
                    </Grid>
                </Grid>
            )}

            {!health && (
                <Paper sx={{ p: 3, textAlign: 'center' }}>
                    <Typography variant="body1" color="text.secondary">
                        No credit health data available yet. Start by creating invoices and managing expenses.
                    </Typography>
                </Paper>
            )}
        </Box>
    );
}
