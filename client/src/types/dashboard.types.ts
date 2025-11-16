export interface MonthlyData {
    month: string;
    revenue: number;
    expenses: number;
}

export interface CurrentMonthMetrics {
    revenue: number;
    expenses: number;
    netCashflow: number;
}

export interface CashflowPrediction {
    nextMonth: {
        revenue: number;
        expenses: number;
        netCashflow: number;
    };
    confidence: 'low' | 'medium' | 'high';
    disclaimer: string;
}

export interface Insight {
    type: 'warning' | 'info' | 'success';
    title: string;
    message: string;
}

export interface DashboardSummary {
    currentMonth: CurrentMonthMetrics;
    chartData: MonthlyData[];
    prediction: CashflowPrediction;
    insights: Insight[];
}
