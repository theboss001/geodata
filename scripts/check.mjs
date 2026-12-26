import { readdirSync, readFileSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const errors = [];
const expect = (condition, message) => condition || errors.push(message);

const text = (max) => (value) =>
  typeof value === 'string' && value.trim() !== '' && value.length <= max;
const matches = (pattern) => (value) =>
  typeof value === 'string' && pattern.test(value);

const fields = {
  countries: {
    code: matches(/^[A-Z]{2}$/),
    name: text(100),
    dialCode: matches(/^\+[1-9]\d{0,3}$/),
    currencyCode: matches(/^[A-Z]{3}$/),
  },
  currencies: {
    code: matches(/^[A-Z]{3}$/),
    name: text(100),
    nameTranslations: (value) => text(100)(value?.fr),
    symbol: text(8),
    decimals: (value) => Number.isInteger(value) && value >= 0 && value <= 4,
  },
  languages: {
    code: matches(/^[a-z]{2,3}$/),
    name: text(100),
    nativeName: (value) => value === null || text(100)(value),
    isLocal: (value) => typeof value === 'boolean',
  },
};

const load = (name) => {
  const rows = JSON.parse(read(`data/${name}.json`));
  const codes = new Set();
  for (const row of rows) {
    const label = `${name} ${row.code}`;
    expect(!codes.has(row.code), `${label}: listed twice`);
    codes.add(row.code);
    for (const [field, isValid] of Object.entries(fields[name])) {
      expect(isValid(row[field]), `${label}: wrong ${field}`);
    }
    for (const field of Object.keys(row)) {
      expect(field in fields[name], `${label}: unknown field ${field}`);
    }
  }
  return { rows, codes };
};

const countries = load('countries');
const currencies = load('currencies');
const languages = load('languages');
const countryLanguages = JSON.parse(read('data/country-languages.json'));

const usedCurrencies = new Set();
for (const { code, currencyCode } of countries.rows) {
  usedCurrencies.add(currencyCode);
  expect(
    currencies.codes.has(currencyCode),
    `countries ${code}: unknown currency ${currencyCode}`,
  );
}
for (const code of currencies.codes) {
  expect(usedCurrencies.has(code), `currencies ${code}: used by no country`);
}

const usedLanguages = new Set();
for (const [country, codes] of Object.entries(countryLanguages)) {
  const label = `country-languages ${country}`;
  expect(countries.codes.has(country), `${label}: unknown country`);
  expect(codes.length > 0, `${label}: no language`);
  expect(new Set(codes).size === codes.length, `${label}: language listed twice`);
  for (const code of codes) {
    usedLanguages.add(code);
    expect(languages.codes.has(code), `${label}: unknown language ${code}`);
  }
}
for (const code of languages.codes) {
  expect(usedLanguages.has(code), `languages ${code}: spoken in no country`);
}

const flags = new Set(readdirSync(new URL('flags/', root)));
for (const code of countries.codes) {
  const file = `${String(code).toLowerCase()}.svg`;
  if (!flags.delete(file)) {
    errors.push(`flags ${file}: missing`);
    continue;
  }
  const svg = read(`flags/${file}`);
  expect(/<svg[\s>]/.test(svg), `flags ${file}: not an SVG image`);
  expect(
    !/<script|<foreignObject|\son\w+\s*=|javascript:/i.test(svg),
    `flags ${file}: contains code`,
  );
}
for (const file of flags) {
  errors.push(`flags ${file}: no such country`);
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(
  `${countries.codes.size} countries, ${currencies.codes.size} currencies, ${languages.codes.size} languages: no error`,
);
