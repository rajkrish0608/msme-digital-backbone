import { useEffect, useState } from 'react';
import { Typography, Grid, Box, CircularProgress, Alert, Paper, Card, CardContent, Chip } from '@mui/material';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import PsychologyIcon from '@mui/icons-material/Psychology';
import * as dashboardApi from '../api/dashboard';
import { DashboardSummary } from '../types/dashboard.types';
import MetricCard from '../components/Dashboard/MetricCard';
import CashflowChart from '../components/Dashboard/CashflowChart';
import PredictionCard from '../components/Dashboard/PredictionCard';
import InsightCard from '../components/Dashboard/InsightCard';

interface AIInsight {
    summary: string;
    recommendations: string[];
    riskFactors: string[];
    opportunities: string[];
}

interface WorkingCapital {
    currentRatio: number;
    quickRatio: number;
    workingCapital: number;
    cashConversionCycle: number;
}

export default function Dashboard() {
    const token = localStorage.getItem('token');
    const [data, setData] = useState<DashboardSummary | null>(null);
    const [aiInsights, setAiInsights] = useState<AIInsight | null>(null);
    const [workingCapital, setWorkingCapital] = useState<WorkingCapital | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [summary, aiRes, wcRes] = await Promise.all([
                    dashboardApi.getDashboardSummary(),
                    fetch('http://localhost:3000/api/insights/ai', {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    fetch('http://localhost:3000/api/working-capital/metrics', {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);

                setData(summary);

                if (aiRes.ok) {
                    const aiData = await aiRes.json();
                    setAiInsights(aiData);
                }

                if (wcRes.ok) {
                    const wcData = await wcRes.json();
                    setWorkingCapital(wcData);
                }
            } catch (err: any) {
                setError(err.response?.data?.message || 'Failed to load dashboard data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [token]);

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Alert severity="error" sx={{ mb: 2 }}>
                {error}
            </Alert>
        );
    }

    if (!data) {
        return null;
    }

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Dashboard
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                Overview of your business performance
            </Typography>

            {/* Metric Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} sm={6} md={4}>
                    <MetricCard
                        title="Revenue (This Month)"
                        value={data.currentMonth.revenue}
                        icon={<TrendingUpIcon sx={{ fontSize: 32, color: 'primary.main' }} />}
                        color="primary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <MetricCard
                        title="Expenses (This Month)"
                        value={data.currentMonth.expenses}
                        icon={<TrendingDownIcon sx={{ fontSize: 32, color: 'secondary.main' }} />}
                        color="secondary"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={4}>
                    <MetricCard
                        title="Net Cashflow"
                        value={data.currentMonth.netCashflow}
                        icon={<AccountBalanceWalletIcon sx={{ fontSize: 32, color: 'success.main' }} />}
                        color="success"
                    />
                </Grid>
            </Grid>

            {/* Chart */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                    <CashflowChart data={data.chartData} />
                </Grid>
            </Grid>

            {/* Prediction */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12}>
                    <PredictionCard prediction={data.prediction} />
                </Grid>
            </Grid>

            {/* Working Capital Metrics */}
            {workingCapital && (
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={12}>
                        <Typography variant="h6" gutterBottom>
                            Working Capital Health
                        </Typography>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Current Ratio
                                </Typography>
                                <Typography variant="h5">
                                    {workingCapital.currentRatio?.toFixed(2) || '0.00'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Quick Ratio
                                </Typography>
                                <Typography variant="h5">
                                    {workingCapital.quickRatio?.toFixed(2) || '0.00'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Working Capital
                                </Typography>
                                <Typography variant="h5">
                                    ₹{workingCapital.workingCapital?.toLocaleString() || '0'}
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card>
                            <CardContent>
                                <Typography variant="body2" color="text.secondary" gutterBottom>
                                    Cash Conversion Cycle
                                </Typography>
                                <Typography variant="h5">
                                    {workingCapital.cashConversionCycle || '0'} days
                                </Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>
            )}

            {/* AI Insights */}
            {aiInsights && (
                <Grid container spacing={3} sx={{ mb: 3 }}>
                    <Grid item xs={12}>
                        <Paper sx={{ p: 3 }}>
                            <Box display="flex" alignItems="center" gap={1} sx={{ mb: 2 }}>
                                <PsychologyIcon color="primary" />
                                <Typography variant="h6">
                                    AI-Powered Insights
                                </Typography>
                            </Box>
                            <Typography variant="body1" paragraph>
                                {aiInsights.summary}
                            </Typography>

                            {aiInsights.recommendations && aiInsights.recommendations.length > 0 && (
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Recommendations
                                    </Typography>
                                    {aiInsights.recommendations.map((rec, idx) => (
                                        <Chip
                                            key={idx}
                                            label={rec}
                                            color="success"
                                            size="small"
                                            sx={{ mr: 1, mb: 1 }}
                                        />
                                    ))}
                                </Box>
                            )}

                            {aiInsights.riskFactors && aiInsights.riskFactors.length > 0 && (
                                <Box sx={{ mb: 2 }}>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Risk Factors
                                    </Typography>
                                    {aiInsights.riskFactors.map((risk, idx) => (
                                        <Chip
                                            key={idx}
                                            label={risk}
                                            color="error"
                                            size="small"
                                            sx={{ mr: 1, mb: 1 }}
                                        />
                                    ))}
                                </Box>
                            )}

                            {aiInsights.opportunities && aiInsights.opportunities.length > 0 && (
                                <Box>
                                    <Typography variant="subtitle2" gutterBottom>
                                        Opportunities
                                    </Typography>
                                    {aiInsights.opportunities.map((opp, idx) => (
                                        <Chip
                                            key={idx}
                                            label={opp}
                                            color="info"
                                            size="small"
                                            sx={{ mr: 1, mb: 1 }}
                                        />
                                    ))}
                                </Box>
                            )}
                        </Paper>
                    </Grid>
                </Grid>
            )}

            {/* Insights */}
            <Box>
                <Typography variant="h6" gutterBottom>
                    Financial Insights
                </Typography>
                {data.insights.map((insight, index) => (
                    <InsightCard key={index} insight={insight} />
                ))}
            </Box>
        </Box>
    );
}
