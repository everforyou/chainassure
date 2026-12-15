/** QMS documentation recommends explicit EIP-1559 fees when wallet defaults are too tight. */
export function recommendMaxFeePerGas(baseFeeHex: string, priorityFeeHex: string): string {
  const baseFee = BigInt(baseFeeHex);
  const priorityFee = BigInt(priorityFeeHex);
  if (baseFee < 0n || priorityFee < 0n) throw new RangeError("Fee values cannot be negative.");
  return `0x${(baseFee * 2n + priorityFee).toString(16)}`;
}

/** Configurable gas headroom; QMS docs use 20% as an example for busy-state variance. */
export function applyGasBuffer(estimateHex: string, bufferBps = 2_000): string {
  const estimate = BigInt(estimateHex);
  if (estimate < 0n) throw new RangeError("Gas estimate cannot be negative.");
  if (!Number.isInteger(bufferBps) || bufferBps < 0 || bufferBps > 10_000) {
    throw new RangeError("bufferBps must be an integer between 0 and 10000.");
  }
  const buffered = (estimate * BigInt(10_000 + bufferBps) + 9_999n) / 10_000n;
  return `0x${buffered.toString(16)}`;
}

export function hexToBigInt(value: string | null | undefined): bigint | null {
  if (!value || !/^0x[0-9a-f]+$/i.test(value)) return null;
  try { return BigInt(value); } catch { return null; }
}

export function formatGwei(value: string | null | undefined): string | null {
  const n = hexToBigInt(value);
  if (n === null) return null;
  const whole = n / 1_000_000_000n;
  const fraction = (n % 1_000_000_000n).toString().padStart(9, "0").replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}
