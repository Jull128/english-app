export const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

/** Выполняет задачи строго последовательно. */
export const createSerialQueue = () => {
  let tail: Promise<unknown> = Promise.resolve();

  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = tail.then(task);
    tail = run.catch(() => undefined);
    return run;
  };
};

type RetryOptions = {
  attempts: number;
  baseDelayMs: number;
  shouldRetry: (error: unknown) => boolean;
};

export const withRetry = async <T>(
  task: () => Promise<T>,
  { attempts, baseDelayMs, shouldRetry }: RetryOptions,
): Promise<T> => {
  for (let attempt = 0; ; attempt++) {
    try {
      return await task();
    } catch (error) {
      if (!shouldRetry(error) || attempt >= attempts - 1) throw error;
      await sleep(baseDelayMs * 2 ** attempt);
    }
  }
};
