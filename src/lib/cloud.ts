/* snake_case → camelCase для ответов API (display_name, operation_id…). */

export type SnakeToCamel<S extends string> =
  S extends `${infer Head}_${infer Tail}`
    ? `${Head}${Capitalize<SnakeToCamel<Tail>>}`
    : S;

export type ConvertKeysToCamelCaseResult<T> = T extends Date
  ? T
  : T extends (infer U)[]
    ? ConvertKeysToCamelCaseResult<U>[]
    : T extends object
      ? {
          [K in keyof T as SnakeToCamel<
            K & string
          >]: ConvertKeysToCamelCaseResult<T[K]>;
        }
      : T;
