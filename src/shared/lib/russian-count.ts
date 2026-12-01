export type RussianNounForms = readonly [one: string, few: string, many: string];

const plurals = new Intl.PluralRules('ru-RU');
const numbers = new Intl.NumberFormat('ru-RU');

export function russianNoun(count: number, [one, few, many]: RussianNounForms) {
  const form = plurals.select(count);
  return form === 'one' ? one : form === 'many' ? many : few;
}

export function formatRussianCount(count: number, forms: RussianNounForms) {
  return `${numbers.format(count)}\u00a0${russianNoun(count, forms)}`;
}
