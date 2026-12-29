import { sleep } from "./sleep";

type RetryOptions = {
  attempts: number;
  delayMs: number;
  shouldRetry: (error: unknown) => boolean;
};

/** Повтор с экспоненциальной задержкой: 0.5s, 1s, 2s… */
export const withRetry = async <T>(
  task: () => Promise<T>,
  options: RetryOptions,
): Promise<T> => {
  let lastError: unknown = null;

  for (let attempt = 0; attempt < options.attempts; attempt++) {
    try {
      return await task();
    } catch (error) {
      lastError = error;

      const isLastAttempt = attempt === options.attempts - 1;
      if (isLastAttempt || !options.shouldRetry(error)) throw error;

      await sleep(options.delayMs * 2 ** attempt);
    }
  }

  throw lastError;
};
