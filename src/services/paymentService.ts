import { ContactUnlock, Listing, Part, Payment } from '../types';
import { calculateUnlockFee, createId } from '../utils/formatters';

export interface DemoPaymentCheckoutInput {
  buyerId: string;
  listing: Listing;
  part: Part;
  method: 'DEMO_UPI' | 'DEMO_CARD';
}

export interface DemoPaymentCheckoutResult {
  payment: Payment;
  unlock: ContactUnlock;
}

/**
 * Simulated payment processor for prototype demonstration.
 * Designed with clean boundaries so Razorpay / Cashfree / UPI gateways can
 * replace processDemoContactUnlock without changing UI workflows.
 */
export function processDemoContactUnlock(
  input: DemoPaymentCheckoutInput
): DemoPaymentCheckoutResult {
  const unlockFee = calculateUnlockFee(input.part.quotePrice);
  const now = new Date().toISOString();

  const payment: Payment = {
    id: createId('pay_demo'),
    buyerId: input.buyerId,
    listingId: input.listing.id,
    partId: input.part.id,
    partName: input.part.name,
    partQuotePrice: input.part.quotePrice,
    unlockFee,
    currency: 'INR',
    method: input.method,
    status: 'SUCCESS',
    isDemoPayment: true,
    createdAt: now,
  };

  const unlock: ContactUnlock = {
    id: createId('unl'),
    buyerId: input.buyerId,
    listingId: input.listing.id,
    partId: input.part.id,
    sellerId: input.listing.sellerId,
    paymentId: payment.id,
    unlockedAt: now,
  };

  return { payment, unlock };
}
