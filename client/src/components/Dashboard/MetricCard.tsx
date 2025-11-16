import { Card, CardContent, Typography, Box } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import TrendingDownIcon from '@mui/icons-material/TrendingDown';
import { formatCurrency } from '../../utils/currency';

interface MetricCardProps {
    title: string;
    value: number;
    trend?: number;
    icon?: React.ReactNode;
    color?: string;
}

export default function MetricCard({ title, value, trend, icon, color = 'primary' }: MetricCardProps) {
    const isPositive = trend !== undefined && trend >= 0;
    const trendColor = isPositive ? 'success.main' : 'error.main';

    return (
        <Card elevation={2}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                        <Typography color="text.secondary" gutterBottom variant="body2">
                            {title}
                        </Typography>
                        <Typography variant="h4" component="div" sx={{ mb: 1 }}>
                            {formatCurrency(value)}
                        </Typography>
                        {trend !== undefined && (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                                {isPositive ? (
                                    <TrendingUpIcon sx={{ fontSize: 16, color: trendColor }} />
                                ) : (
                                    <TrendingDownIcon sx={{ fontSize: 16, color: trendColor }} />
                                )}
                                <Typography variant="body2" sx={{ color: trendColor }}>
                                    {Math.abs(trend).toFixed(1)}%
                                </Typography>
                            </Box>
                        )}
                    </Box>
                    {icon && (
                        <Box
                            sx={{
                                backgroundColor: `${color}.light`,
                                borderRadius: 2,
                                p: 1,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                            }}
                        >
                            {icon}
                        </Box>
                    )}
                </Box>
            </CardContent>
        </Card>
    );
}
