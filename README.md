# ENDEAL — მომსახურების პაკეტები (static site)

Static, mobile-only version of the ENDEAL packages prototype. It has no build step, so you can host it on GitHub Pages as it is.

## URL parameters

| Param     | Values                                         | Default  |
|-----------|------------------------------------------------|----------|
| `theme`   | `light`, `dark`, `auto` (follows the phone)    | `light`  |
| `package` | `econom`, `premium`, `luxury`, `compare` (or `e`, `p`, `l`, `c`); `mode` works too | `econom` |
| `expand`  | `1` opens every accordion section              | off      |

Examples:

```
index.html?theme=dark&package=premium
index.html?theme=light&package=compare
index.html?theme=auto&mode=luxury
```

When someone taps a package tab, the `package` value in the URL changes to match, so the current link can be shared.

## Deploy

Push this folder to a repo, then turn on Pages under **Settings → Pages → Deploy from branch** and pick the branch's root folder.

## Motion

Sections, cards, list rows and footer links fade and slide in as they scroll into view. The header ornaments draw in on load, the hero phone floats, the gold tab pill slides between packages, and accordions animate open and closed. All of this is turned off for visitors whose phone is set to reduce motion.
