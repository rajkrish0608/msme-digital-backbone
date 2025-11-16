import { GSTSummary } from './gst.service.js';

/**
 * Convert GST summary to CSV format
 */
export function exportGSTToCSV(summary: GSTSummary): string {
    const lines: string[] = [];

    // Header
    lines.push('GST Summary Report');
    lines.push('');

    // Period
    lines.push(`Period,From,To`);
    lines.push(`,${summary.period.from},${summary.period.to}`);
    lines.push('');

    // Summary data
    lines.push('Description,Amount (₹)');
    lines.push(`Outward Supplies,${summary.outwardSupplies.toFixed(2)}`);
    lines.push(`Input GST Credit,${summary.inputGST.toFixed(2)}`);
    lines.push(`Net GST Payable,${summary.netGSTPayable.toFixed(2)}`);
    lines.push('');

    // GST Breakdown
    lines.push('GST Breakdown,Amount (₹)');
    lines.push(`CGST Collected,${summary.breakdown.cgst.toFixed(2)}`);
    lines.push(`SGST Collected,${summary.breakdown.sgst.toFixed(2)}`);
    lines.push(`IGST Collected,${summary.breakdown.igst.toFixed(2)}`);

    return lines.join('\n');
}

/**
 * Convert GST summary to JSON format
 */
export function exportGSTToJSON(summary: GSTSummary): string {
    return JSON.stringify(summary, null, 2);
}

/**
 * Generate filename for GST export
 */
export function generateGSTExportFilename(format: 'csv' | 'json', fromDate: string, toDate: string): string {
    const from = fromDate.replace(/-/g, '');
    const to = toDate.replace(/-/g, '');
    return `gst-summary-${from}-to-${to}.${format}`;
}
