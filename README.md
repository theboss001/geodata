# geodata

Reference data about countries, currencies and languages, and the flag of each country.

| Path | Contents |
|---|---|
| `data/countries.json` | 244 countries: code, name, dial code, currency |
| `data/currencies.json` | 153 currencies: code, name, French name, symbol, decimals |
| `data/languages.json` | 74 languages spoken in Africa: code, name, local name, and whether it is a local language |
| `data/country-languages.json` | by country code, the main languages spoken in Africa |
| `flags/<code>.svg` | the flag of a country, with its code in lowercase |

**Don't use the JSON files at the root in a new project.** They are kept for older ones and have known errors, such as outdated currencies and wrong dial codes.

## Use

Read a tagged version, never `main`:

```
https://cdn.jsdelivr.net/gh/theboss001/geodata@v1.0.0/data/countries.json
https://cdn.jsdelivr.net/gh/theboss001/geodata@v1.0.0/flags/ci.svg
```

Store the country code, not the link of its flag: the start of the link belongs in the settings of your application.

## Rules

- Countries and currencies use ISO codes. Antarctica and territories with no permanent population are left out.
- Languages use the two-letter ISO code, or the three-letter one when there is none.
- `isLocal` is false for the languages used across many countries: Arabic, English, French, Portuguese and Spanish.
- `nativeName` is `null` when it is not known for certain.
- `country-languages.json` is not a complete list: it only has languages of `languages.json`.

## Change the data

1. Edit the files, then run `node scripts/check.mjs`. It also runs on each push.
2. Add a tag: a new last number for a correction, a new middle number for new entries, a new first number when a field is renamed or removed. Never move a tag.

## Sources

- Currencies of each country, and part of the languages: [Unicode CLDR](https://cldr.unicode.org) 49.1.
- Languages of each country: CLDR and [Glottolog](https://glottolog.org) (CC BY 4.0). Every link is in at least one of them.
- Flags: [hampusborgos/country-flags](https://github.com/hampusborgos/country-flags).
