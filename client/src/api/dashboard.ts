import apiClient from './client';
import { DashboardSummary } from '../types/dashboard.types';

/**
 * Get dashboard summary data
 */
export async function getDashboardSummary(): Promise<DashboardSummary> {
    const response = await apiClient.get<{ success: boolean; data: DashboardSummary }>(
        '/dashboard/summary'
    );
    return response.data.data;
}
