import assert from 'node:assert/strict';
import test from 'node:test';
import { CATALOG_PRODUCTS } from '../data/catalog.ts';
import { filterAndSortProducts } from './catalogQuery.ts';

test('filterAndSortProducts filters by category and search term cleanly', () => {
  const result = filterAndSortProducts(CATALOG_PRODUCTS, {
    category: 'nameplates',
    search: 'shiva',
  });
  assert.equal(result.totalItems, 1);
  assert.equal(result.items[0]?.slug, 'shivalaya-gold-home-nameplate');
});

test('filterAndSortProducts sorts ascending and descending by INR paise price', () => {
  const asc = filterAndSortProducts(CATALOG_PRODUCTS, { sort: 'price-asc', pageSize: 10 });
  const desc = filterAndSortProducts(CATALOG_PRODUCTS, { sort: 'price-desc', pageSize: 10 });
  assert.ok(asc.items[0].basePricePaise <= asc.items[asc.items.length - 1].basePricePaise);
  assert.ok(desc.items[0].basePricePaise >= desc.items[desc.items.length - 1].basePricePaise);
});

test('filterAndSortProducts applies availability, price ceiling, and pagination clamping', () => {
  const ready = filterAndSortProducts(CATALOG_PRODUCTS, {
    availability: 'READY_TO_SHIP',
    maxPricePaise: 150000,
    page: 99,
    pageSize: 6,
  });
  assert.equal(ready.totalItems, 2);
  assert.equal(ready.currentPage, 1);
  assert.equal(ready.totalPages, 1);
});

test('filterAndSortProducts returns empty result gracefully for upcoming empty categories', () => {
  const empty = filterAndSortProducts(CATALOG_PRODUCTS, { category: 'keychains-gifts' });
  assert.equal(empty.totalItems, 0);
  assert.equal(empty.items.length, 0);
  assert.equal(empty.totalPages, 1);
});
