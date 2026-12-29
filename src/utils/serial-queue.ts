/** Очередь «строго по одной задаче»: нужна, чтобы записи на Диск не обгоняли друг друга. */
export const createSerialQueue = () => {
  let tail: Promise<unknown> = Promise.resolve();

  return <T>(task: () => Promise<T>): Promise<T> => {
    const run = tail.then(task, task);

    tail = run.then(
      () => undefined,
      () => undefined,
    );

    return run;
  };
};

export const serialize = createSerialQueue();
