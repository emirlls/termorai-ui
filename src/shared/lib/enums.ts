/** The member name of an enum value (`{ Applied: 1 }`, 1 → 'Applied'), used to build translation keys. */
export const enumName = <T extends Record<string, number>>(
  enumObject: T,
  value: T[keyof T],
): keyof T & string => {
  const name = (Object.keys(enumObject) as (keyof T & string)[]).find((key) => enumObject[key] === value);
  if (name === undefined) throw new Error(`Unknown enum value ${String(value)}`);
  return name;
};

/** Every value of an enum in declaration order (select options, stage columns). */
export const enumValues = <T extends Record<string, number>>(enumObject: T) =>
  Object.values(enumObject) as T[keyof T][];
