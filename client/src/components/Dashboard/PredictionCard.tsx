import { Card, CardContent, Typography, Box, Chip } from '@mui/material';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { CashflowPrediction } from '../../types/dashboard.types';
import { formatCurrency } from '../../utils/currency';

interface PredictionCardProps {
    prediction: CashflowPrediction;
}

export default function PredictionCard({ prediction }: PredictionCardProps) {
    const confidenceColor =
        prediction.confidence === 'high'
            ? 'success'
            : prediction.confidence === 'medium'
                ? 'warning'
                : 'error';

    return (
        <Card elevation={2}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="h6">Next Month Prediction</Typography>
                    <Chip
                        label={`${prediction.confidence} confidence`}
                        color={confidenceColor}
                        size="small"
                    />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <TrendingUpIcon color="primary" />
                    <Typography variant="body2" color="text.secondary">
                        AI-powered cashflow forecast
                    </Typography>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 2, mb: 2 }}>
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            Revenue
                        </Typography>
                        <Typography variant="h6" color="primary.main">
                            {formatCurrency(prediction.nextMonth.revenue)}
                        </Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            Expenses
                        </Typography>
                        <Typography variant="h6" color="secondary.main">
                            {formatCurrency(prediction.nextMonth.expenses)}
                        </Typography>
                    </Box>
                    <Box>
                        <Typography variant="body2" color="text.secondary">
                            Net Cashflow
                        </Typography>
                        <Typography
                            variant="h6"
                            color={prediction.nextMonth.netCashflow >= 0 ? 'success.main' : 'error.main'}
                        >
                            {formatCurrency(prediction.nextMonth.netCashflow)}
                        </Typography>
                    </Box>
                </Box>

                <Typography variant="caption" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                    {prediction.disclaimer}
                </Typography>
            </CardContent>
        </Card>
    );
}
