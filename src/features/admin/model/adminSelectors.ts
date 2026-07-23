export type CountGroup = {
  label: string;
  count: number;
};

export const countBy = <T>(
  items: T[],
  getValue: (item: T) => string,
  unknownLabel = 'Unknown',
): CountGroup[] =>
  [
    ...items.reduce((counts, item) => {
      const value = getValue(item) || unknownLabel;
      counts.set(value, (counts.get(value) ?? 0) + 1);
      return counts;
    }, new Map<string, number>()),
  ]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count);

