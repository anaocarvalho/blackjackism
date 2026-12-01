---
name: visual-performance-budget
description: Limits on blur, animated backgrounds and effects so the glass UI stays smooth on phones. Use when adding any visual effect.
---

# Visual performance budget

- At most **4 blurred surfaces** visible at once; blur radius ≤ 28px.
- At most **one** animated background; pause it when the tab is hidden; slower and simpler on phones.
- Animate only `transform` and `opacity`. Never animate `backdrop-filter` or `box-shadow` size.
- Target 60 fps on a mid-range phone; if a component drops frames, use a static gradient on phones.
- Card images: preload the next cards' images lightly; use SVG or properly sized PNG.
- Note the cost of each chosen component in the component list.
