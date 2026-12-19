# ENDEAL — მომსახურების პაკეტები (static site)

Static, mobile-only version of the ENDEAL packages prototype. It has no build step, so you can host it on GitHub Pages as it is.

## URL parameters

| Param     | Values                                         | Default  |
|-----------|------------------------------------------------|----------|
| `lang`    | `ka`, `en`, `ru`                               | `ka`     |
| `theme`   | `light`, `dark`, `auto` (follows the phone)    | `light`  |
| `package` | `econom`, `premium`, `luxury`, `compare` (or `e`, `p`, `l`, `c`); `mode` works too | `econom` |
| `expand`  | `1` opens every accordion section              | off      |

Examples:

```
index.html?theme=dark&package=premium
index.html?theme=light&package=compare
index.html?theme=auto&mode=luxury
index.html?lang=en&package=premium
```

When someone taps a package tab, the `package` value in the URL changes to match, so the current link can be shared.

## Service pages

Each service has its own page:

| Page              | Service    |
|-------------------|------------|
| `plumbing.html`   | Plumbing   |
| `electrical.html` | Electrical |
| `cleaning.html`   | Cleaning   |

They take the same `lang`, `theme` and `expand` parameters as `index.html` (there is no `package`). The tabs at the top link between the three pages and keep those parameters, for example `electrical.html?lang=en&theme=dark`. Their script is `js/service.js`; every page shares `css/page.css`.

## Translations

The pages are written in Georgian. English and Russian text lives in `js/i18n.js`: each key is a Georgian string from `index.html` or a service page and its value is `[English, Russian]`. When `lang` is `en` or `ru`, the page swaps every matching text node, plus `alt`, `aria-label` and `title` attributes and the page title, before it is shown. If you change Georgian text in `index.html`, update its key in `js/i18n.js` too, or that string will stay in Georgian.

## Deploy

Push this folder to a repo, then turn on Pages under **Settings → Pages → Deploy from branch** and pick the branch's root folder.

## Motion

Sections, cards, list rows and footer links fade and slide in as they scroll into view. The header ornaments draw in on load, the hero phone floats, the gold tab pill slides between packages, and accordions animate open and closed. All of this is turned off for visitors whose phone is set to reduce motion.
