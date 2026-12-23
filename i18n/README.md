# Translations

Italian is the source language: the Italian text in the code is the key. `<code>.json` maps every
key to its translation (en, fr, de, es). The app loads only `web/src/lang/<code>.js` for the language
in use; those files are generated, never edited by hand.

    node scripts/i18n.mjs check   # strings in the code with no translation, unused entries, lost {placeholders}
    node scripts/i18n.mjs build   # writes web/src/lang/<code>.js from the json files
    node scripts/i18n.mjs prune   # drops entries no longer used anywhere in the code

A new or changed string: run `check`, add the keys it lists to each `<code>.json` with the
translation, then `build`. Changing an Italian text changes its key: translate it again (check lists it).

The checker finds strings passed to `T(...)`, strings the engine translates while building the style
labels, the text of `index.html`, and counts an entry as used whenever its text appears as a string
literal in the code (helpers like `wait('Fine riposo')` translate later). Style texts (names,
descriptions, methods) are not here: they live per language in `data/styles.json` (`texts`).
