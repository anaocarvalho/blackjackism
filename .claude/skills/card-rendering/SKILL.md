---
name: card-rendering
description: How to render cards, the face-down hole card and fallback card faces. Use when building or changing the Card component.
---

# Card rendering

- `<Card card faceDown />`: solid rounded card per Lumi's spec, image from `card.images?.svg ?? card.image`.
- Face-down: themed back (CSS) rather than the API's back.png, so it matches the glass style.
- Image failure (`onError`): switch to a drawn face: rank top-left, suit symbol (♠♥♦♣), red for ♥♦.
- Accessible name: "Ace of spades" / "face-down card". Decorative `<img alt="">` inside a labelled element.
- Fixed aspect ratio (5:7) so layout doesn't jump while images load.
- Hole-card flip: two faces with `backface-visibility: hidden`, rotateY per Kai's MI spec.
