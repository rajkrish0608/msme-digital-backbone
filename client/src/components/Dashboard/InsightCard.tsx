import { Alert, AlertTitle } from '@mui/material';
import { Insight } from '../../types/dashboard.types';

interface InsightCardProps {
    insight: Insight;
}

export default function InsightCard({ insight }: InsightCardProps) {
    return (
        <Alert severity={insight.type} sx={{ mb: 2 }}>
            <AlertTitle>{insight.title}</AlertTitle>
            {insight.message}
        </Alert>
    );
}
