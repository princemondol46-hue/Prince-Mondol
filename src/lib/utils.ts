import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(amount / 1000); // Assuming 1000 coins = $1
}

export function generateReferralCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}
