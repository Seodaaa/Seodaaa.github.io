# What the site counts

Everything goes to GoatCounter (seoda.goatcounter.com) as anonymous events. Only that something happened is counted,
bucketed (never exact times), with no names, no ids and no mouse paths. Skye's own browser is excluded (`#toggle-goatcounter`).

Export for analysis: GoatCounter → Settings → Export (CSV), or the API.

## Older events
`first-number/<key>`, `opened/<key>`, `opened/what-i-noticed`, `story-link/<key>`, `boring-link/<card>`,
`found-before-leaving/N-of-M`, `pile/started`, `pile/touched`, `intro/played|skipped|tapped-through`, `for/<slug>[/<page>]`,
`receipt/shown`, `phone/shake`, `guess/<id>/<pick>/right|wrong`, `guess/<id>/skipped`, `sound/on|off`,
`flow/<next|prev|rail|strip>/<from>><to>`, `click: …` (nav, email, LinkedIn, resume request, GitHub, slides).

## Added Dec 7 (js/metrics.js, rain.js, chain.js)

Who is looking (once per tab)
- `meta/daypart/<morning|afternoon|evening|night>`: visitor's local time of day
- `meta/input/<touch|mouse>`
- `meta/theme-on-arrival/<dark|light>`: what they saw first (night default included)
- `meta/visit/<first|second|third-or-more>`: visits from the same browser (a plain counter in localStorage, no id)
- `meta/reduced-motion`
- `meta/came-back/<page>`: switched tabs and returned
- `meta/copied-text/<page>`

Reading
- `dwell/<page>/<under-5s|5-15s|15-30s|30-60s|1-3min|over-3min>`: time the tab was in view, sent when they first leave the tab or page
- `scroll/<page>/<25|50|75|100>`: deepest point reached (pages longer than one screen, not the rain page)

The rain
- `rain/first-click-after/<time>`: how long before the first number was opened
- `rain/order/<n>/<key>`: which number was opened nth
- `rain/approaches/<key>/<1|2|3-plus>`: times the mouse went to a number before clicking it (hesitation; mouse only)
- `rain/read/<key>/<time>`: how long a card stayed open
- `rain/all-found-after/<time>`: time to find everything
- `rain/left/<n>-opened/<time>`: when they left the tab, how many numbers they had opened and how long they stayed

The pull chain
- `chain/1-flicker`, `chain/2-lights-out`, `chain/3-bulb-broken`, `chain/repair/<1-4>`, `chain/lights-back-on`

## Report ideas
- Funnel: visit → first number → all five → pile → "meet the person" / "boring stuff" → contact
- Hesitation: do people who go back and forth before clicking read longer? Which number gets approached most?
- Time to first click vs. leaving empty-handed: where is the cut-off?
- Daypart and device: do evening/phone visitors behave differently from daytime desktop ones?
- Which number gets opened first, which last, which gets read longest
- Easter eggs: share who pulls the chain once, twice, or until the maintenance guy complains
- Application links (`for/<slug>`): which companies' readers actually clicked

Caveats: small numbers, some visits are bots (Linux, link-preview fetches); dwell is lost if the browser kills the tab before sending.

## Feedback box (Dec 9)
- `feedback/opened/<page>`, `feedback/sent/<page>`, `feedback/mailto/<page>` (fallback before Formspree is set up). The messages themselves go to email, not GoatCounter.
