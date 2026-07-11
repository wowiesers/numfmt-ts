import test from 'node:test';
import assert from 'node:assert/strict';
import { formatNumber, NumberFormatError, parseDecimals } from '../src/formatter.ts';

test('groups thousands with commas', () => {
  assert.equal(formatNumber(1234567.891, { decimals: 2 }), '1,234,567.89');
});

test('uses two decimals by default', () => {
  assert.equal(formatNumber('42'), '42.00');
});

test('pads fractions to the requested length', () => {
  assert.equal(formatNumber('7.5', { decimals: 4 }), '7.5000');
});

test('rounds half up away from zero', () => {
  assert.equal(formatNumber('0.995', { decimals: 2 }), '1.00');
  assert.equal(formatNumber('-1.005', { decimals: 2 }), '-1.01');
});

test('carries across grouped digits', () => {
  assert.equal(formatNumber('999.999', { decimals: 2 }), '1,000.00');
});

test('supports zero decimal places', () => {
  assert.equal(formatNumber('1234.5', { decimals: 0 }), '1,235');
});

test('does not print negative zero', () => {
  assert.equal(formatNumber('-0.001', { decimals: 2 }), '0.00');
});

test('accepts a leading plus sign', () => {
  assert.equal(formatNumber('+1234.2', { decimals: 1 }), '1,234.2');
});

test('rejects unsupported number formats', () => {
  assert.throws(() => formatNumber('1e6'), NumberFormatError);
  assert.throws(() => formatNumber('1,234'), NumberFormatError);
  assert.throws(() => formatNumber(''), NumberFormatError);
});

test('validates decimal places', () => {
  assert.throws(() => formatNumber('1', { decimals: -1 }), NumberFormatError);
  assert.throws(() => formatNumber('1', { decimals: 13 }), NumberFormatError);
  assert.equal(parseDecimals('0'), 0);
  assert.equal(parseDecimals('12'), 12);
  assert.throws(() => parseDecimals('2.5'), NumberFormatError);
});
