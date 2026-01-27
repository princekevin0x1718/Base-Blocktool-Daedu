import { Hex } from "viem";
import { privateKeyToAddress } from "viem/accounts";

export const max = (a: bigint, b: bigint) => {
  return a > b ? a : b;
};

export const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function retry<T>(
  fn: () => Promise<T>,
  options: {
    maxRetries?: number;
    delay?: number;
    exponentialBackoff?: boolean;
    onRetry?: (error: unknown, attempt: number) => void;
    shouldRetry?: (error: unknown) => boolean;
  } = {}
): Promise<T> {
  const {
    maxRetries = 3,
    delay = 500,
    exponentialBackoff = false,
    onRetry,
    shouldRetry = () => true,
  } = options;

  let lastError: unknown;
  let currentDelay = delay;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;

      // Check if we should retry this error
      if (!shouldRetry(error)) {
        throw error;
      }

      // If this was the last attempt, throw the error
      if (attempt === maxRetries) {
        throw error;
      }

      // Call onRetry callback if provided
      if (onRetry) {
        onRetry(error, attempt + 1);
      }

      // Wait before retrying
      if (exponentialBackoff) {
        await sleep(currentDelay);
        currentDelay *= 2; // Double the delay for next retry
      } else {
        await sleep(delay);
      }
    }
  }

  throw lastError;
}

export const getPrivateKeyToAddress = (
  privateKey: Hex
): `0x${string}` | null => {
  try {
    return privateKeyToAddress(privateKey);
  } catch (_) {
    return null;
  }
};
