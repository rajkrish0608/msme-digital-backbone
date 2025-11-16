export interface OCRResult {
    vendorName: string;
    amount: number;
    gstAmount: number;
    dateGuess?: string;
    confidence: number;
}

/**
 * Mock OCR service that extracts bill data from uploaded file
 * In production, this would use Tesseract.js or a cloud OCR service
 * 
 * @param fileBuffer - Uploaded file buffer
 * @param filename - Original filename
 * @returns Extracted bill data
 */
export async function extractBillData(
    fileBuffer: Buffer,
    filename: string
): Promise<OCRResult> {
    // Simulate OCR processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Mock extraction - in production, this would parse actual image/PDF
    // For demo purposes, return realistic sample data
    const mockVendors = [
        'ABC Suppliers Pvt Ltd',
        'XYZ Trading Company',
        'Global Enterprises',
        'Metro Services',
        'Tech Solutions India',
    ];

    const randomVendor = mockVendors[Math.floor(Math.random() * mockVendors.length)];
    const baseAmount = Math.floor(Math.random() * 50000) + 5000;
    const gstPercent = [5, 12, 18, 28][Math.floor(Math.random() * 4)];
    const gstAmount = (baseAmount * gstPercent) / 100;

    // Generate a date within last 30 days
    const date = new Date();
    date.setDate(date.getDate() - Math.floor(Math.random() * 30));

    return {
        vendorName: randomVendor,
        amount: baseAmount,
        gstAmount: gstAmount,
        dateGuess: date.toISOString(),
        confidence: 0.85, // Mock confidence score
    };
}

/**
 * Real OCR implementation using Tesseract.js (commented out for now)
 * Uncomment and use this when ready to implement actual OCR
 */
/*
import Tesseract from 'tesseract.js';

export async function extractBillDataReal(
  fileBuffer: Buffer,
  filename: string
): Promise<OCRResult> {
  try {
    // Perform OCR
    const { data: { text } } = await Tesseract.recognize(fileBuffer, 'eng', {
      logger: m => console.log(m),
    });
    
    // Parse extracted text
    const vendorName = extractVendorName(text);
    const amount = extractAmount(text);
    const gstAmount = extractGSTAmount(text);
    const dateGuess = extractDate(text);
    
    return {
      vendorName,
      amount,
      gstAmount,
      dateGuess,
      confidence: calculateConfidence(text),
    };
  } catch (error) {
    console.error('OCR extraction failed:', error);
    throw new Error('Failed to extract data from bill');
  }
}

function extractVendorName(text: string): string {
  // Implement vendor name extraction logic
  // Look for patterns like "From:", "Vendor:", company name at top, etc.
  const lines = text.split('\n');
  return lines[0] || 'Unknown Vendor';
}

function extractAmount(text: string): number {
  // Look for patterns like "Total:", "Amount:", "Rs.", "₹"
  const amountRegex = /(?:total|amount|rs\.?|₹)\s*:?\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i;
  const match = text.match(amountRegex);
  if (match) {
    return parseFloat(match[1].replace(/,/g, ''));
  }
  return 0;
}

function extractGSTAmount(text: string): number {
  // Look for GST amount patterns
  const gstRegex = /(?:gst|tax)\s*:?\s*(\d+(?:,\d+)*(?:\.\d{2})?)/i;
  const match = text.match(gstRegex);
  if (match) {
    return parseFloat(match[1].replace(/,/g, ''));
  }
  return 0;
}

function extractDate(text: string): string | undefined {
  // Look for date patterns
  const dateRegex = /(\d{1,2}[-/]\d{1,2}[-/]\d{2,4})/;
  const match = text.match(dateRegex);
  if (match) {
    return new Date(match[1]).toISOString();
  }
  return undefined;
}

function calculateConfidence(text: string): number {
  // Simple confidence calculation based on text quality
  // In production, use more sophisticated methods
  const hasAmount = /(?:total|amount|rs\.?|₹)/i.test(text);
  const hasGST = /gst/i.test(text);
  const hasDate = /\d{1,2}[-/]\d{1,2}[-/]\d{2,4}/.test(text);
  
  let confidence = 0.5;
  if (hasAmount) confidence += 0.2;
  if (hasGST) confidence += 0.2;
  if (hasDate) confidence += 0.1;
  
  return Math.min(confidence, 1.0);
}
*/
