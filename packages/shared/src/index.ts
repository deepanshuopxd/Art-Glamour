/**
 * Shared domain constants, INR currency formatters, WhatsApp helpers, and status definitions
 * used consistently across Art Glamour frontend and backend modules.
 */

export const CURRENCY_CODE = 'INR' as const;

export const STUDIO_WHATSAPP_NUMBER = '7060821370' as const;
export const STUDIO_WHATSAPP_URL = 'https://wa.me/917060821370' as const;
export const STUDIO_ADDRESS =
  'Surya Complex, Kaladhungi Road, Durga Colony, Azad Nagar, Heera Naagar, Haldwani, Uttarakhand 263139.' as const;

export const ORDER_STATUSES = [
  'ORDER_PLACED',
  'ORDER_CONFIRMED',
  'IN_PRODUCTION',
  'READY_FOR_DISPATCH',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const CANCELLATION_REQUEST_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
] as const;

export type CancellationRequestStatus =
  (typeof CANCELLATION_REQUEST_STATUSES)[number];

export const USER_ROLES = ['CUSTOMER', 'ADMIN', 'SUPER_ADMIN'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/**
 * Builds a direct WhatsApp enquiry URL pre-filled with optional product name and notes.
 */
export function buildWhatsAppEnquiryUrl(
  productTitle?: string,
  details?: string,
): string {
  const cleanTitle = productTitle?.trim();
  const cleanDetails = details?.trim();
  if (!cleanTitle && !cleanDetails) {
    return STUDIO_WHATSAPP_URL;
  }

  const lines = [
    cleanTitle
      ? `Hello Art Glamour, I'm interested in purchasing "${cleanTitle}".`
      : 'Hello Art Glamour, I would like to enquire about a handmade resin piece.',
  ];
  if (cleanDetails) {
    lines.push(`Details: ${cleanDetails}`);
  }
  return `${STUDIO_WHATSAPP_URL}?text=${encodeURIComponent(lines.join('\n'))}`;
}

/**
 * Formats an integer amount in paise into Indian Rupee display format (e.g. ₹2,499).
 */
export function formatInrFromPaise(
  amountInPaise: number,
  options?: { showDecimals?: boolean },
): string {
  if (!Number.isFinite(amountInPaise)) {
    throw new RangeError('amountInPaise must be a finite number');
  }

  const rupees = amountInPaise / 100;
  const showDecimals = options?.showDecimals ?? amountInPaise % 100 !== 0;

  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: CURRENCY_CODE,
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(rupees);
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  ORDER_PLACED: 'Order Placed',
  ORDER_CONFIRMED: 'Order Confirmed on WhatsApp',
  IN_PRODUCTION: 'Handcrafting in Studio',
  READY_FOR_DISPATCH: 'Ready for Dispatch',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled (Owner Approved)',
};

export const CANCELLATION_STATUS_LABELS: Record<CancellationRequestStatus, string> = {
  PENDING: 'Pending Owner Review',
  APPROVED: 'Approved (Order Cancelled)',
  REJECTED: 'Rejected by Studio',
};
