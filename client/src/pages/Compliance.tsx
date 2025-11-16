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
    Divider,
} from '@mui/material';
import LoadingSpinner from '../components/Common/LoadingSpinner';

interface ComplianceScore {
    overallScore: number;
    gstCompliance: number;
    invoiceCompliance: number;
    expenseCompliance: number;
    recommendations: string[];
    lastUpdated: string;
}

interface ComplianceHistory {
    id: string;
    score: number;
    createdAt: string;
}

export default function Compliance() {
    const token = localStorage.getItem('token');
    const [loading, setLoading] = useState(true);
    const [score, setScore] = useState<ComplianceScore | null>(null);
    const [history, setHistory] = useState<ComplianceHistory[]>([]);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            const [scoreRes, historyRes] = await Promise.all([
                fetch('http://localhost:3000/api/compliance/score', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
                fetch('http://localhost:3000/api/compliance/history', {
                    headers: { Authorization: `Bearer ${token}` },
                }),
            ]);

            if (scoreRes.ok) {
                const data = await scoreRes.json();
                setScore(data);
            }

            if (historyRes.ok) {
                const data = await historyRes.json();
                setHistory(Array.isArray(data) ? data : data.data || []);
            }
        } catch (err) {
            console.error('Failed to load compliance data', err);
        } finally {
            setLoading(false);
        }
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return 'success';
        if (score >= 60) return 'warning';
        return 'error';
    };

    const getScoreLabel = (score: number) => {
        if (score >= 80) return 'Excellent';
        if (score >= 60) return 'Good';
        if (score >= 40) return 'Fair';
        return 'Needs Improvement';
    };

    if (loading) return <LoadingSpinner />;

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Compliance Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
                Monitor your business compliance across GST, invoicing, and expenses
            </Typography>

            {score && (
                <Grid container spacing={3}>
                    {/* Overall Score */}
                    <Grid item xs={12} md={4}>
                        <Card>
                            <CardContent>
                                <Typography variant="h6" gutterBottom>
                                    Overall Compliance Score
                                </Typography>
                                <Box display="flex" alignItems="center" justifyContent="center" sx={{ my: 3 }}>
                                    <Typography variant="h2" color={`${getScoreColor(score.overallScore)}.main`}>
                                        {score.overallScore}
                                    </Typography>
                                    <Typography variant="h4" color="text.secondary">
                                        /100
                                    </Typography>
                                </Box>
                                <Box display="flex" justifyContent="center">
                                    <Chip
                                        label={getScoreLabel(score.overallScore)}
                                        color={getScoreColor(score.overallScore)}
                                    />
                                </Box>
                                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 2, textAlign: 'center' }}>
                                    Last updated: {new Date(score.lastUpdated).toLocaleDateString()}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>

                    {/* Component Scores */}
                    <Grid item xs={12} md={8}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Compliance Breakdown
                            </Typography>

                            <Box sx={{ mb: 3 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Typography variant="body2">GST Compliance</Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {score.gstCompliance}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={score.gstCompliance}
                                    color={getScoreColor(score.gstCompliance)}
                                    sx={{ height: 8, borderRadius: 1 }}
                                />
                            </Box>

                            <Box sx={{ mb: 3 }}>
                                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Typography variant="body2">Invoice Compliance</Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {score.invoiceCompliance}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={score.invoiceCompliance}
                                    color={getScoreColor(score.invoiceCompliance)}
                                    sx={{ height: 8, borderRadius: 1 }}
                                />
                            </Box>

                            <Box>
                                <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                                    <Typography variant="body2">Expense Compliance</Typography>
                                    <Typography variant="body2" fontWeight="bold">
                                        {score.expenseCompliance}%
                                    </Typography>
                                </Box>
                                <LinearProgress
                                    variant="determinate"
                                    value={score.expenseCompliance}
                                    color={getScoreColor(score.expenseCompliance)}
                                    sx={{ height: 8, borderRadius: 1 }}
                                />
                            </Box>
                        </Paper>
                    </Grid>

                    {/* Recommendations */}
                    <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Recommendations
                            </Typography>
                            <List>
                                {Array.isArray(score.recommendations) && score.recommendations.map((rec, index) => (
                                    <ListItem key={index} disablePadding sx={{ mb: 1 }}>
                                        <ListItemText
                                            primary={rec}
                                            primaryTypographyProps={{ variant: 'body2' }}
                                        />
                                    </ListItem>
                                ))}
                                {(!Array.isArray(score.recommendations) || score.recommendations.length === 0) && (
                                    <Typography variant="body2" color="text.secondary">
                                        No recommendations at this time. Keep up the good work!
                                    </Typography>
                                )}
                            </List>
                        </Paper>
                    </Grid>

                    {/* History */}
                    <Grid item xs={12} md={6}>
                        <Paper sx={{ p: 3 }}>
                            <Typography variant="h6" gutterBottom>
                                Score History
                            </Typography>
                            <List>
                                {Array.isArray(history) && history.map((item, index) => (
                                    <Box key={item.id}>
                                        <ListItem disablePadding>
                                            <ListItemText
                                                primary={`Score: ${item.score}`}
                                                secondary={new Date(item.createdAt).toLocaleDateString()}
                                            />
                                            <Chip
                                                label={getScoreLabel(item.score)}
                                                color={getScoreColor(item.score)}
                                                size="small"
                                            />
                                        </ListItem>
                                        {index < history.length - 1 && <Divider sx={{ my: 1 }} />}
                                    </Box>
                                ))}
                                {(!Array.isArray(history) || history.length === 0) && (
                                    <Typography variant="body2" color="text.secondary">
                                        No history available yet
                                    </Typography>
                                )}
                            </List>
                        </Paper>
                    </Grid>
                </Grid>
            )}
        </Box>
    );
}
