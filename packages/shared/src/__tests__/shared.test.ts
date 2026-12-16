import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildWhatsAppEnquiryUrl,
  CANCELLATION_REQUEST_STATUSES,
  formatInrFromPaise,
  ORDER_STATUSES,
  STUDIO_ADDRESS,
  STUDIO_WHATSAPP_URL,
} from '../index.ts';

test('formatInrFromPaise formats whole and fractional INR amounts using en-IN grouping', () => {
  assert.equal(formatInrFromPaise(249900), '₹2,499');
  assert.equal(formatInrFromPaise(125050), '₹1,250.50');
  assert.equal(formatInrFromPaise(0), '₹0');
});

test('formatInrFromPaise rejects non-finite numbers', () => {
  assert.throws(() => formatInrFromPaise(Number.NaN), RangeError);
  assert.throws(() => formatInrFromPaise(Number.POSITIVE_INFINITY), RangeError);
});

test('buildWhatsAppEnquiryUrl builds studio WhatsApp link with optional product context', () => {
  assert.equal(STUDIO_WHATSAPP_URL, 'https://wa.me/917060821370');
  assert.equal(buildWhatsAppEnquiryUrl(), 'https://wa.me/917060821370');
  const url = buildWhatsAppEnquiryUrl('Shivalaya Nameplate', 'Size 14 inch');
  assert.ok(url.startsWith('https://wa.me/917060821370?text='));
  assert.ok(decodeURIComponent(url).includes('Shivalaya Nameplate'));
  assert.ok(decodeURIComponent(url).includes('Size 14 inch'));
});

test('studio address and order/cancellation domain statuses are configured cleanly', () => {
  assert.ok(STUDIO_ADDRESS.includes('Surya Complex, Kaladhungi Road'));
  assert.ok(STUDIO_ADDRESS.includes('Haldwani, Uttarakhand 263139'));
  assert.ok(ORDER_STATUSES.includes('ORDER_CONFIRMED'));
  assert.ok(ORDER_STATUSES.includes('CANCELLED'));
  assert.deepEqual(CANCELLATION_REQUEST_STATUSES, ['PENDING', 'APPROVED', 'REJECTED']);
});
