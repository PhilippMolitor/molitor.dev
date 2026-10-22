# General

- This project uses Node.js 26 and pnpm 12, both installed with mise.
- Use `pnpm dev` to start the development server.
- This project is a portfolio website built with the SvelteKit framework and Svelte version 5 (runes).

# Styling

- Always prefer Tailwind CSS v4 utility classes over inline CSS.
- Use `cn()` whenever classes need to be combined or conditionally applied.
- Do not use template strings for class name composition; prefer `cn()` instead.

# SEO Metadata and Titles

- Use i18n for page titles and SEO metadata.
- Page titles should always be generated from the wrapping `meta_title` translation key.
- Use `<pagename>__title` as the variable passed into `meta_title`.

# Internationalization (i18n)

- The paraglide framework is used to manage translations.
- The translations are stored in the `messages` directory.
- Keys are namespaced by \_\_ (double underscore) to avoid conflicts with other keys.
- Commonly used phrases like "Yes", "No", "Close", "Open", "Save", "Delete", and alike go in the `common` namespace.
- Example keys and their messages:
  - `page_projects__title`: "Projects"
  - `page_resume__section_prior_experience__title`: "Prior Experience"
- Using translations in the code is done by importing the `m` object from the `#lib/i18n/messages` module: `import { m } from '#lib/i18n/messages.js';`

## Adding a new translation

1. Add a new file to the `messages` directory, preferrably to the `en.json` file.
2. Make sure the development server is running so the generated code is updated.
3. Use the new translation key in the code.

## Interpolation of variables in translations

General example:

```json
{
  "greeting": "Hello {name}!",
  "items_count": "{count, plural, one {# item} other {# items}}",
  "welcome_message": "Welcome to {appName}, {username}!"
}
```

### Matching

The message below will match the following conditions:

| Platform | User Gender | Message                                                                     |
| -------- | ----------- | --------------------------------------------------------------------------- |
| android  | male        | {username} has to download the app on his phone from the Google Play Store. |
| ios      | female      | {username} has to download the app on her iPhone from the App Store.        |
| \*       | \*          | The person has to download the app.                                         |

> [!NOTE]
> The example below uses the inlang message format plugin for illustrative purposes. The syntax may differ depending on the plugin you are using.

```json
{
  "jojo_mountain_day": [
    {
      "match": {
        "platform=android, userGender=male": "{username} has to download the app on his phone from the Google Play Store.",
        "platform=ios, userGender=female": "{username} has to download the app on her iPhone from the App Store.",
        "platform=*, userGender=*": "The person has to download the app."
      }
    }
  ]
}
```

### Pluralization

You can define a variable in your message and then use it in the selector. Paraglide uses `Intl.PluralRules` under the hood to determine the plural form.

| Inputs  | Condition         | Message              |
| ------- | ----------------- | -------------------- |
| count=1 | countPlural=one   | There is one cat.    |
| count>1 | countPlural=other | There are many cats. |

> [!TIP]
> Read the `local countPlural = count: plural` syntax as "create a local variable `countPlural` that equals `plural(count)`".

```json
{
  "some_happy_cat": [
    {
      "declarations": ["input count", "local countPlural = count: plural"],
      "selectors": ["countPlural"],
      "match": {
        "countPlural=one": "There is one cat.",
        "countPlural=other": "There are many cats."
      }
    }
  ]
}
```

### Ordinal pluralization (1st, 2nd, 3rd…)

`plural` forwards its options to `Intl.PluralRules`, so you can request ordinal categories by passing `type=ordinal`.

```json
{
  "finished_readout": [
    {
      "declarations": [
        "input placeNumber",
        "local ordinalCategory = placeNumber: plural type=ordinal"
      ],
      "selectors": ["ordinalCategory"],
      "match": {
        "ordinalCategory=one": "You finished in {placeNumber}st place",
        "ordinalCategory=two": "You finished in {placeNumber}nd place",
        "ordinalCategory=few": "You finished in {placeNumber}rd place",
        "ordinalCategory=*": "You finished in {placeNumber}th place"
      }
    }
  ]
}
```

> [!TIP]
> Ordinal category names (`one`, `two`, `few`, `other`, etc.) follow `Intl.PluralRules` for the active locale.
