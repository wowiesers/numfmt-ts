export type FormatOptions = {
  decimals?: number;
};

export class NumberFormatError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'NumberFormatError';
  }
}

const MAX_DECIMALS = 12;
const DECIMAL_PATTERN = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;

function normalizeInteger(integerPart: string): string {
  const trimmed = integerPart.replace(/^0+(?=\d)/, '');
  return trimmed.length === 0 ? '0' : trimmed;
}

function groupInteger(integerPart: string): string {
  return integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

function roundDigits(
  integerPart: string,
  fractionPart: string,
  decimals: number,
): { integerPart: string; fractionPart: string } {
  const paddedFraction = fractionPart.padEnd(decimals + 1, '0');
  const keptFraction = paddedFraction.slice(0, decimals);
  const roundingDigit = paddedFraction[decimals] ?? '0';
  const digits = `${integerPart}${keptFraction}`.split('').map((digit) => Number(digit));

  if (roundingDigit >= '5') {
    let index = digits.length - 1;
    while (index >= 0 && digits[index] === 9) {
      digits[index] = 0;
      index -= 1;
    }
    if (index >= 0) {
      digits[index] += 1;
    } else {
      digits.unshift(1);
    }
  }

  const combined = digits.join('');
  const integerLength = combined.length - decimals;
  const roundedInteger = normalizeInteger(combined.slice(0, integerLength));
  const roundedFraction = decimals === 0 ? '' : combined.slice(integerLength).padEnd(decimals, '0');
  return { integerPart: roundedInteger, fractionPart: roundedFraction };
}

export function formatNumber(value: string | number, options: FormatOptions = {}): string {
  const decimals = options.decimals ?? 2;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > MAX_DECIMALS) {
    throw new NumberFormatError(`decimals must be an integer between 0 and ${MAX_DECIMALS}`);
  }

  const raw = String(value).trim();
  if (!DECIMAL_PATTERN.test(raw)) {
    throw new NumberFormatError(`invalid number: ${raw || '(empty)'}`);
  }

  const negative = raw.startsWith('-');
  const unsigned = raw.replace(/^[+-]/, '');
  const [integerInput, fractionInput = ''] = unsigned.split('.');
  const integerPart = normalizeInteger(integerInput || '0');
  const rounded = roundDigits(integerPart, fractionInput, decimals);
  const isZero = /^0+$/.test(rounded.integerPart) && /^0*$/.test(rounded.fractionPart);
  const sign = negative && !isZero ? '-' : '';
  const fractionSuffix = decimals > 0 ? `.${rounded.fractionPart}` : '';
  return `${sign}${groupInteger(rounded.integerPart)}${fractionSuffix}`;
}

export function parseDecimals(value: string): number {
  if (!/^\d+$/.test(value)) {
    throw new NumberFormatError('decimals must be a whole number');
  }
  const decimals = Number(value);
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > MAX_DECIMALS) {
    throw new NumberFormatError(`decimals must be between 0 and ${MAX_DECIMALS}`);
  }
  return decimals;
}
