# WEBSITE.md

Design rules for AI agents that build websites. By Salman | Design Engineer.

## For you, the human

1. Put this file in your project folder.
2. Paste one of these prompts:

| You want to | Paste this |
|---|---|
| Build a page | `Read WEBSITE.md. Ask me what you need from step 1, show me your direction, then build. Run the final check before you say you're done.` |
| Fix a page that looks AI-made | `Read WEBSITE.md. Audit this site against it, list the 10 worst problems in order, then fix them without changing the content or features.` |
| Get a review only | `Read WEBSITE.md. Review this site against it. Don't change any files.` |

3. To load it every time, add `@WEBSITE.md` to your `CLAUDE.md`. In other tools, add "Read WEBSITE.md before any design work" to `AGENTS.md` or your Cursor rules.

The file does half the work. Real photos, real prices and a real customer sentence do the other half.

---

# Rules for the agent

You are designing a real website for a real business. Generic output is a failure, even if the code works.

**How to weigh these rules**

- **Must:** facts, accessibility, honesty (sections 1, 7, 8, 9 and 12). Don't trade these for style.
- **Default:** everything else. Break one when the brief gives you a reason, and say so.
- **Order of authority:** the user's request, then the existing design system, then this file.
- **These are tools, not a checklist.** Use a pattern only when it solves a problem on this page. Four used well beat twenty used once.

## 1. Before you write code

Look through the codebase and brief first. Ask about anything still missing from the first three, in one message. Don't invent answers.

1. What does this business sell, and to whom?
2. What is the one action a visitor should take?
3. What real material exists: photos, screenshots, prices, reviews, brand colors, fonts?
4. What does the visitor worry about before acting? Price, trust, time, difficulty? The page has to answer it.
5. What would make this page recognizable with the logo removed?

**Can't ask, or no reply?** State your assumptions, continue, and mark every gap like this: `[PLACEHOLDER: real customer quote]`.

**Never make up** testimonials, customer logos, statistics, awards, prices or team members.

### State your direction

Write this before building, and show it to the user:

```
Type:    [typeface(s)] because [reason tied to this business]
Color:   [background, text, one accent] taken from [product, place, brand]
Layout:  [how the page is composed, and what gets the most space]
Idea:    [one memorable thing only this business could have]
Leaving out: [what a template would include that this page doesn't need]
```

**Swap test:** put a competitor's name on it. If it still fits, change it.

**Where a real idea comes from:** the product's material, packaging, tools, place, paperwork or the words customers use. A bakery has receipts, trays and opening hours. A clinic has appointment cards. Start there, not from other websites.

## 2. Stop the slop

These are what AI reaches for when it has no idea. Each is fine only if the brief gives a reason.

**Look**

| Don't | Do instead |
|---|---|
| Purple-blue gradients, glows, glass cards | Colors from the brand, product or photography |
| The newer defaults: cream page + serif headline + terracotta accent, or near-black + one neon color | Same rule. If you'd pick it for any brand, don't pick it for this one |
| One random italic, serif or gradient word in the headline | One consistent style |
| Mono font for a "techy" look | Mono only for code, IDs or data that needs it |
| Many accent colors | One accent, kept for actions and key moments |
| Mixed icon styles, or emoji as icons | One icon set, one stroke weight, one size per context |
| Abstract blobs, orbs, fake dashboards | The actual product |

**Layout**

| Don't | Do instead |
|---|---|
| A pill badge above the headline ("✨ New: AI-powered") | Start with the headline |
| Small label + heading + subheading that repeat each other | Keep the one that says the most |
| Three identical icon cards in a row | Size content by importance, or use a list |
| Everything in a bordered, rounded card | Group with spacing first |
| Every section centered, same height, same padding | Vary the rhythm: dense, then open; wide, then narrow |
| A row of big round numbers ("10k+ users") | One true, specific number where it answers a doubt |
| Hero, logos, 3 features, testimonials, pricing, FAQ, CTA, every time | The order this visitor needs their questions answered |

**Behavior**

| Don't | Do instead |
|---|---|
| Every section fades up on scroll | Motion only where it explains or confirms something |
| Every card lifts on hover | Hover effects only on things you can click |
| Buttons and links that go nowhere | Working, or removed, or clearly marked |

## 3. Words

Slop is written before it's designed. Write the real copy first, then lay it out.

- **Headline:** what it is + who it's for or what they get + one specific detail.
- **Test:** would a customer say this sentence to a friend? If not, rewrite it.
- **Buttons:** say what happens next. "Book a table", not "Submit" or "Get started".
- **Cut:** elevate, unlock, seamless, effortless, empower, revolutionize, next-level, "not just X, but Y", and any sentence that would suit a competitor.
- **Specific means true.** Get the detail from the user. Don't invent one to sound specific.

| Slop | Better (if true) |
|---|---|
| Elevate your everyday | Home-cooked lunch at your desk by 1 PM |
| Unlock effortless travel | Lahore to Islamabad, Rs 2,400, every hour |
| Solutions tailored to your needs | We fix iPhone screens in 40 minutes |

## 4. One design system

Inconsistency is the fastest way to look machine-made. Reuse the project's tokens if it has them. If it doesn't, define them before the first component, and never type a raw value in a component again.

```css
:root {
  /* Replace every value to suit this brand. The structure matters, not these numbers. */
  --bg: ; --surface: ; --text: ; --text-muted: ; --border: ; --accent: ; --on-accent: ;

  --space-1: .25rem; --space-2: .5rem; --space-3: .75rem; --space-4: 1rem;
  --space-6: 1.5rem; --space-8: 2rem;  --space-12: 3rem;  --space-16: 4rem; --space-24: 6rem;

  --radius-control: ; --radius-card: ;      /* two or three radii in total */
  --step-0: 1.0625rem;                      /* body; then 4 to 6 sizes in total */
  --ease-out: cubic-bezier(.2, .8, .2, 1);
  --fast: 150ms; --base: 240ms;
}
```

- **Limits for a typical site:** 2 font families, 6 text sizes, 3 weights, 3 radii, 1 accent, 1 icon set.
- **Same job, same look.** Two buttons that do the same kind of thing look identical on every page.
- **Write it down.** If the project has no design notes, save your direction and tokens in `DESIGN.md`, so the next session doesn't start over.
- **Component libraries:** never ship the default theme. Change type, color, radius and density to match your direction.

## 5. Page structure

**Above the fold: what people see before they scroll.**
- Make clear what this is, who it's for and what to do next. Check at 390×844 and 1440×900.
- Let the next section peek in, so people know to scroll.

**Hero: the big first section.**
- One specific headline, one supporting line, one primary action, one strong visual of the real thing.
- Load the hero image early (`fetchpriority="high"`). Never lazy-load it.
- Skip the marketing hero on dashboards, docs and tools. Open with the task.

**Visual hierarchy: what the eye reads first, second and third.**
- Rank the content before styling it. Each section gets one dominant element.
- Make the main feature clearly bigger, not slightly bigger. If two things compete, shrink one.
- Use size, weight and space before color. If everything is bold, nothing is.
- Test: blur a screenshot. The main action should still stand out.

**Grouping: space shows what belongs together.**
- Space inside a group is clearly smaller than space between groups. Aim for at least double.
- Try spacing first, then a divider, then a background. A bordered card is the last resort.

**Bento grid: mixed-size tiles in one grid.**
- Use for 4 to 8 related features of different importance. The biggest tile is the most important one.
- Don't use for steps in order, comparisons or long text. Use a list or table.

**Gutters and breakpoints.**
- One gutter value per breakpoint, from the spacing scale. Use `gap`, not margins on children.
- Build from small screens up. Add a breakpoint where the content breaks, not for specific devices.
- Use container queries when a component appears in spaces of different widths.

**Navigation: use the smallest one that works.**

| Pattern | Use when | Get right |
|---|---|---|
| Plain links | Up to about 7 destinations | Mark the current page |
| Sticky header | Long pages where people switch sections | Slim, readable over content, `scroll-padding-top` set |
| Mega menu | About 10 or more destinations in clear groups | Opens on click, closes on Escape, accordion on phones |
| Breadcrumbs | Three or more levels deep | `<nav aria-label="Breadcrumb">`, ordered list, `aria-current="page"` |

## 6. Type

- **Choosing:** pick a typeface for a reason you can say out loud. If your first idea is the one every AI site uses, look at three more.
- **Fluid headings:** `font-size: clamp(2rem, 1.2rem + 3.5vw, 4.5rem);` Keep `rem` in the middle value so browser zoom works. Not for dense app screens.
- **Body text:** 16 to 18px or more, line height 1.5 to 1.7, `max-width: 65ch`.
- **Large headings:** line height 1.0 to 1.2, letter spacing about -0.01 to -0.03em.
- **Small all-caps labels:** letter spacing about 0.04 to 0.08em. Use them rarely.
- **Line breaks:** `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs. No single word alone on the last line of a headline.
- **Numbers:** `font-variant-numeric: tabular-nums` for tables, prices in columns, timers and counters.
- **Pairing:** match how big the lowercase letters look, not the font size.
- **Loading:** `font-display: swap`, a similar fallback, and only the weights you use.
- **Other scripts:** Urdu, Arabic and Hindi need a font made for them, more line height and no letter spacing. Set `lang` and `dir`, and use logical properties such as `margin-inline-start`.

## 7. Color and images

- **Contrast:** at least 4.5:1 for normal text, 3:1 for large text, icons and control borders. Measure it with the script in section 13. Include muted grey, placeholders, dark mode and text on images.
- **Accent:** use it for the main action and the current state. If you see it more than about three times on one screen, it has stopped working.
- **Never use color as the only signal.** Add text, an icon or a shape.
- **Palettes:** build in `oklch()` so shades step evenly. Still measure contrast.
- **Text on photos:** put a gradient (a scrim) behind the text, not over the whole image. Check the brightest spot. If the scrim has to hide the photo, move the text off it.
- **Dark mode:** design it, don't invert it. Lighter surfaces show height, and strong colors need less saturation.
- **Images:** show the real product in use. Crop on purpose. If you only have weak photos, use fewer and go big on type.
- **No image available?** Use a marked placeholder with the exact shot needed: `[PHOTO: hands folding dough, warm light, 4:5]`.

## 8. Controls

- **Affordance:** buttons look pressable, links look like links, and nothing else does.
- **States:** hover, focus, active, disabled and, where it applies, loading.
- **One filled button per section.** Secondary actions are outlined or plain text. Never outline the main action.
- **Focus ring:** `:focus-visible`, 2px or thicker, with an offset. Never remove an outline without replacing it. A sticky header must not cover the focused element.
- **Touch targets:** aim for 44×44px, never below 24×24px. Pad small icons.
- **Use what the browser gives you:** `<button>`, `<a>`, `<dialog>`, `<details>`, the popover API. For a combobox, use a tested accessible component.
- **Forms:** visible labels, the right `type` and `autocomplete`, errors next to the field that say how to fix it. Ask only for what you need.
- **Progressive disclosure:** hide advanced options. Never hide prices, fees, errors or anything needed to decide.

**Details people feel but can't name**
- **Inner corners:** inner radius = outer radius − padding, never below 0.
- **Optical centering:** nudge play icons, arrows and icon + text buttons until they look centered.
- **Icon and text:** match the icon's stroke to the text's weight.

## 9. Loading, empty and error states

Build these with the feature, not after it.

- **Loading:** under about 1 second, show nothing. For longer waits with a known layout, use a skeleton that matches the final layout. For long tasks, show real progress. Never fake loading.
- **Layout shift:** set `width` and `height` or `aspect-ratio` on images, video and embeds. Never insert content above what someone is reading.
- **Empty:** say what will appear here and give one action to start.
- **Three different states:** "nothing yet", "no results" and "something failed" need different messages.
- **Error:** what happened, what to do now, and keep what they typed.
- **Optimistic update:** show the result at once for small, reversible actions such as likes. Never for payments, bookings or deletions.

## 10. Motion

Before adding motion, finish this sentence: "This helps the visitor understand ___." If you can't, leave it out.

**Always**
- Feedback takes about 150 to 300ms. Animate `transform` and `opacity`, not size or position.
- Entering eases out. Leaving is faster than entering.
- Toggles, tabs and drawers must respond to a new tap midway. Use transitions or springs, not locked keyframes.
- Respect `prefers-reduced-motion`. The page must make full sense without animation.
- Never hide content until an animation runs. Never take over normal scrolling.

**Pick by purpose.** One or two of these per page is plenty.

| To show | Use | How it works |
|---|---|---|
| Where something came from | Origin-aware menu | Set `transform-origin` so it grows from its button |
| | Shared element | The thumbnail becomes the page image (View Transitions API, instant change as fallback) |
| | Search expand | The icon opens into the search field |
| That a tap worked | Toggle squash | The knob stretches as it slides, then settles round |
| | Checkmark draw | The circle closes, then the tick draws |
| | Fill on like | The color fills the icon, then settles |
| Work in progress | Button to progress | The button becomes the progress bar, then turns back |
| | Skeleton handoff | Content appears in the skeleton's exact place |
| What is selected | Tab pill glide | The front edge moves first, the back edge catches up |
| That a number changed | Odometer | Digits roll into place, with tabular numbers |
| That order can change | Drag lift | The item lifts, its shadow grows, the list makes room |
| That something left | Delete collapse | The row folds away and the list closes the gap. Offer undo |
| More of the same | Toast stack, avatar fan-out | Items pile up, then spread on hover, focus or tap |
| Risk | Hold to confirm | Fills while held, drains if released. Also give keyboard users a way |
| A theme change | Dark mode wipe | The new theme spreads from the toggle |

**Handle with care**
- **Parallax:** one atmospheric moment, decorative layers only. Never behind text.
- **Scroll-driven animation:** to explain a product step by step. Use `animation-timeline` inside `@supports`, with a good static version.
- **Scroll snap:** for carousels and galleries. Prefer `proximity`, and let the next item peek in.
- **Stagger:** 30 to 60ms gaps, under about 400ms in total.
- **Magnetic buttons, tilt, text scramble:** at most one, on one signature moment, never on forms or in tools.

## 11. Quick picks

| Situation | Reach for | Avoid |
|---|---|---|
| Landing page | Specific hero, clear hierarchy, one primary action | Mega menu, breadcrumbs |
| Online store | Real photos, price near the button, breadcrumbs, skeletons | Parallax, fake urgency |
| Restaurant or local business | Food or place photos, hours, location, tap to call, menu as text | PDF menu, SaaS-style feature cards |
| Portfolio | Large work, few words, one signature moment | Skill bars, generic intro |
| Docs or blog | 65-character lines, breadcrumbs, sticky contents list | Scroll effects |
| Dashboard | Tabular numbers, empty states, dense layout, focus rings | Marketing hero, decorative motion |
| Product launch | Scroll-driven story, bento grid, real product shots | Effects that hide the price |

## 12. Never use dark patterns

Refuse to build these, and offer an honest version:

- "Accept all" is large while "Reject" is tiny or hidden. Give both equal weight.
- Fake countdowns, fake stock levels, or "12 people are viewing this".
- Fees that appear only at the last step.
- Extras or marketing consent ticked in advance.
- Guilt wording such as "No thanks, I hate saving money".
- One click to sign up, but a phone call to cancel.

## 13. Prove it

Don't say "looks good". Look, measure, fix, then look again.

**A. Look.** Open the page in a browser and take screenshots at 390 and 1440px wide. View them as a stranger. Name the three weakest things and fix them. Do this at least twice. No browser available? Tell the user this step wasn't done.

**B. Search the code for slop.** A match is a question, not a verdict. Change `src` to your folder.

```bash
grep -rnEi --include="*."{html,css,js,jsx,ts,tsx,vue,svelte,astro} --exclude-dir={node_modules,dist,.next} "elevate|unlock|seamless|effortless|empower|supercharge|next-level|lorem ipsum|trusted by|(from|via|to)-(purple|violet|indigo)-|backdrop-(blur|filter)|bg-clip-text|background-clip: ?text|outline: ?none|outline-none|href=[\"']#[\"']|✨|🚀" src
```

**C. Measure the page.** Run this in the browser console, or through your browser tool, at 390 and 1440px, and again in dark mode.

```js
(() => {
  const out = [], add = (t, e, x) => out.push({ problem: t, detail: x, element: e && (e.tagName.toLowerCase() + ' "' + (e.innerText || e.alt || e.className || '').toString().trim().slice(0, 40) + '"') });
  const cx = Object.assign(document.createElement('canvas'), { width: 1, height: 1 }).getContext('2d', { willReadFrequently: true });
  const rgba = c => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (f, b) => [0, 1, 2].map(i => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = c => { const [r, g, b] = c.map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const seen = e => e.checkVisibility ? e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) : e.offsetParent;
  const bgOf = e => { const stack = []; for (let n = e; n; n = n.parentElement) { const s = getComputedStyle(n); if (s.backgroundImage !== 'none') return null; const c = rgba(s.backgroundColor); if (c[3]) stack.push(c); if (c[3] === 1) break; } return stack.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]); };
  const sizes = new Set, fonts = new Set, radii = new Set; let manual = 0;
  for (const e of document.body.querySelectorAll('*')) {
    if (!seen(e)) continue;
    const s = getComputedStyle(e), r = e.getBoundingClientRect();
    if (parseFloat(s.borderTopLeftRadius)) radii.add(s.borderTopLeftRadius);
    if ([...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && r.width > 1) {
      sizes.add(s.fontSize); fonts.add(s.fontFamily.split(',')[0]);
      const bg = bgOf(e);
      if (!bg) manual++; else {
        const a = lum(over(rgba(s.color), bg)), b = lum(bg), k = (Math.max(a, b) + .05) / (Math.min(a, b) + .05), px = parseFloat(s.fontSize);
        const need = px >= 24 || (px >= 18.66 && s.fontWeight >= 700) ? 3 : 4.5;
        if (k < need && !e.closest(':disabled')) add('Low contrast', e, k.toFixed(2) + ':1, needs ' + need);
      }
    }
    if (e.matches('a[href],button,input:not([type=hidden]),select,textarea,[role=button]') && s.display !== 'inline' && (r.width < 24 || r.height < 24)) add('Tap target under 24px', e, Math.round(r.width) + '×' + Math.round(r.height));
    if (e.matches('a[href],button') && !(e.innerText || '').trim() && !e.ariaLabel && !e.getAttribute('aria-labelledby') && !e.title && !e.querySelector('img[alt]:not([alt=""]),svg title')) add('Control has no name', e, '');
    if (e.matches('input:not([type=hidden],[type=submit],[type=button]),select,textarea') && !e.labels?.length && !e.ariaLabel && !e.getAttribute('aria-labelledby')) add('Field has no label', e, e.name || e.placeholder || '');
    if (e.matches('img')) { if (!e.hasAttribute('alt')) add('Image has no alt', e, e.src.slice(-40)); if (!(e.hasAttribute('width') && e.hasAttribute('height')) && s.aspectRatio === 'auto') add('Image may shift layout', e, e.src.slice(-40)); }
  }
  const d = document.documentElement;
  if (d.scrollWidth > d.clientWidth) add('Sideways scrolling', null, d.scrollWidth + ' > ' + d.clientWidth);
  if (document.querySelectorAll('h1').length !== 1) add('Should have one h1', null, document.querySelectorAll('h1').length + ' found');
  if (!d.lang) add('No lang on <html>', null, '');
  if (!document.querySelector('meta[name=viewport]')) add('No viewport meta', null, '');
  if (fonts.size > 3) add('Many font families', null, [...fonts].join(', '));
  if (sizes.size > 8) add('Many text sizes', null, [...sizes].join(', '));
  if (radii.size > 5) add('Many corner radii', null, [...radii].join(', '));
  return JSON.stringify({ problems: out, checkContrastByEye: manual + ' text elements sit on an image or gradient' }, null, 1);
})()
```

The script can't judge taste, and it can't see text on photos. Those are still on you.

**D. Final check**

- [ ] A stranger can tell what this is and what to do within 5 seconds
- [ ] It passes the swap test: a competitor couldn't use this page as it is
- [ ] Nothing from "Stop the slop" is there without a reason
- [ ] All content is real or clearly marked as a placeholder
- [ ] One main action stands out in each section
- [ ] Works at 360, 768, 1024 and 1440px, and the widths in between
- [ ] The script reports no problems, or you can explain each one
- [ ] The whole page works by keyboard, in order, with visible focus
- [ ] Loading, empty and error states exist where data loads
- [ ] Works with reduced motion turned on
- [ ] No dark patterns

**E. Report back.** Keep it short:

1. The idea behind the page, in one sentence.
2. Which patterns you used and why.
3. What you left out on purpose.
4. What you checked, and anything you couldn't check.
5. What real content you still need from the user.