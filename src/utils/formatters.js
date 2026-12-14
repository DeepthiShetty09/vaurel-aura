import { BRAND } from '../config/constants';

/**
 * Format a numeric amount in Indian Rupees (INR).
 */
export function formatINR(amount) {
  const numeric = Number(amount || 0);
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(numeric);
}

/**
 * Compute 18% GST-inclusive tax breakdown based on shipping state.
 * Intra-state (Karnataka): 9% CGST + 9% SGST
 * Inter-state (Rest of India): 18% IGST
 */
export function calculateGstBreakdown(inclusiveAmount, destinationState = '') {
  const gross = Number(inclusiveAmount || 0);
  const rate = BRAND.gstRatePercent / 100;
  const taxableValue = Number((gross / (1 + rate)).toFixed(2));
  const totalTax = Number((gross - taxableValue).toFixed(2));
  const isIntraState =
    destinationState.trim().toLowerCase() === BRAND.state.toLowerCase();

  if (isIntraState) {
    const halfTax = Number((totalTax / 2).toFixed(2));
    return {
      isIntraState: true,
      taxableValue,
      cgst: halfTax,
      sgst: Number((totalTax - halfTax).toFixed(2)),
      igst: 0,
      totalTax,
      gross,
    };
  }

  return {
    isIntraState: false,
    taxableValue,
    cgst: 0,
    sgst: 0,
    igst: totalTax,
    totalTax,
    gross,
  };
}
