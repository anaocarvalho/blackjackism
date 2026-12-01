---
name: motion-and-timing-spec
description: Motion tokens (durations, easings, sequencing) for every animation. Use when setting or reviewing animation timing.
---

# Motion and timing spec

Motion tokens (define in the spec; Riley implements as CSS variables / constants):
| Token | Value | Use |
|---|---|---|
| `--dur-press` | 120ms | button/chip press |
| `--dur-fast` | 180ms | hovers, toggles, toasts in |
| `--dur-card` | 320ms | one card sliding in |
| `--dur-flip` | 450ms | hole-card flip |
| `--dur-result` | 600ms | result banner + bankroll count |
| `--stagger-deal` | 180ms | gap between dealt cards |
| `--dealer-pause` | 450ms | pause between dealer draws |
| `--ease-out` | cubic-bezier(0.22, 1, 0.36, 1) | things arriving |
| `--ease-in-out` | cubic-bezier(0.65, 0, 0.35, 1) | flips, moves |
| `--ease-spring` | spring-like overshoot, subtle | chip landing, win |

Rules: a full deal finishes in under ~1.2 s; player input is never blocked longer than the
animation that explains it; outcomes appear within 300 ms of the last card; offer a
"Fast play" toggle (halves durations) for regulars.
