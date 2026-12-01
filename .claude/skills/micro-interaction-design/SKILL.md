---
name: micro-interaction-design
description: Specifies each micro-interaction using trigger, rules, feedback and loops. Use when designing or reviewing any small interactive moment.
---

# Micro-interaction design

Write `docs/design/micro-interactions.md`. One entry per interaction:

```
### MI-<n>: <name>
**Trigger:** user action or system event
**Rules:** what happens and when it's allowed
**Feedback:** visual (+ haptic on supported phones, + optional sound later)
**Timing:** duration and easing token (from motion-and-timing-spec)
**Reduced motion:** the alternative
**Component:** React Bits / 21st.dev / custom
**Accessibility:** announcement or focus behaviour
```

Proof-of-concept set: chip tap, bet count-up, clear bet, deal sequence, card hit, hole-card flip,
button press, disabled action, active hand change, split animation, double (chip doubles),
bust, blackjack celebration, win, push, lose, bankroll count, shuffle moment, offline toast,
reset chips. Haptics: `navigator.vibrate(10)` on chip tap and win where supported; never required.
