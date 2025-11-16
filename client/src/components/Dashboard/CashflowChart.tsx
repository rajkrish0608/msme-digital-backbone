import { Card, CardContent, Typography, Box, useTheme } from '@mui/material';
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer,
} from 'recharts';
import { MonthlyData } from '../../types/dashboard.types';
import { formatCurrency } from '../../utils/currency';

interface CashflowChartProps {
    data: MonthlyData[];
}

export default function CashflowChart({ data }: CashflowChartProps) {
    const theme = useTheme();

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            return (
                <Box
                    sx={{
                        backgroundColor: 'background.paper',
                        p: 1.5,
                        border: 1,
                        borderColor: 'divider',
                        borderRadius: 1,
                    }}
                >
                    <Typography variant="body2" sx={{ mb: 0.5 }}>
                        {payload[0].payload.month}
                    </Typography>
                    <Typography variant="body2" sx={{ color: theme.palette.primary.main }}>
                        Revenue: {formatCurrency(payload[0].value)}
                    </Typography>
                    <Typography variant="body2" sx={{ color: theme.palette.secondary.main }}>
                        Expenses: {formatCurrency(payload[1].value)}
                    </Typography>
                </Box>
            );
        }
        return null;
    };

    return (
        <Card elevation={2}>
            <CardContent>
                <Typography variant="h6" gutterBottom>
                    Revenue vs Expenses (Last 6 Months)
                </Typography>
                <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={data} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="month" />
                        <YAxis tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`} />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend />
                        <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke={theme.palette.primary.main}
                            strokeWidth={2}
                            name="Revenue"
                            dot={{ r: 4 }}
                        />
                        <Line
                            type="monotone"
                            dataKey="expenses"
                            stroke={theme.palette.secondary.main}
                            strokeWidth={2}
                            name="Expenses"
                            dot={{ r: 4 }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
