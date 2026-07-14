import { MortgageResult, CommissionResult } from '../types';

export function calculateMortgage(
  propertyPrice: number,
  downPaymentPercent: number,
  interestRate: number,
  loanTermMonths: number
): MortgageResult {
  const loanAmount = propertyPrice * (1 - downPaymentPercent / 100);
  const monthlyRate = interestRate / 100 / 12;
  const payment = loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths)) / (Math.pow(1 + monthlyRate, loanTermMonths) - 1);
  const totalPayment = payment * loanTermMonths;
  const totalInterest = totalPayment - loanAmount;

  return {
    loanAmount: Math.round(loanAmount),
    interestRate,
    loanTermMonths,
    monthlyPayment: Math.round(payment),
    totalPayment: Math.round(totalPayment),
    totalInterest: Math.round(totalInterest),
  };
}

export function calculateCommission(
  propertyPrice: number,
  commissionPercent: number = 0.5, // 0.5% for both parties
  taxPercent: number = 9 // 9% tax on commission
): CommissionResult {
  const commissionAmount = propertyPrice * (commissionPercent / 100);
  const taxAmount = commissionAmount * (taxPercent / 100);
  const totalAmount = commissionAmount + taxAmount;

  return {
    propertyPrice,
    commissionPercent,
    commissionAmount: Math.round(commissionAmount),
    taxPercent,
    taxAmount: Math.round(taxAmount),
    totalAmount: Math.round(totalAmount),
    description: `${commissionPercent}% مبلغ ملک + ${taxPercent}% مالیات`,
  };
}

export function calculatePricePerMeter(price: number, area: number): number {
  if (!area || !price) return 0;
  return Math.round(price / area);
}

export function formatPrice(price: number): string {
  if (!price) return 'توافقی';
  return price.toLocaleString('fa-IR') + ' تومان';
}

export function estimatePropertyPrice(
  area: number,
  pricePerMeter: number,
  neighborhoodFactor: number = 1,
  bedroomFactor: number = 1,
  floorFactor: number = 1
): number {
  return Math.round(area * pricePerMeter * neighborhoodFactor * bedroomFactor * floorFactor);
}
