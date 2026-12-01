---
name: integrate-21st-dev-components
description: How to add 21st.dev components to the codebase and adapt them. Use when Lumi or Kai has chosen a 21st.dev component.
---

# Integrate 21st.dev components

1. Only add components in `docs/design/component-list.md` with Theo's approval.
2. Use the install command from the component's page on https://21st.dev (usually a shadcn-style
   `npx` command), or copy the source.
3. shadcn-style components may expect `components.json`, a `cn()` helper (`clsx` + `tailwind-merge`)
   and an `@/` path alias; set these up once, with Theo's approval, if needed.
4. Place in `src/components/ui/`. Convert TS to JS if the project is JS (or keep the project TS).
5. Restyle to tokens; check keyboard and focus behaviour still work.
6. Note author and URL in a comment at the top of the file.
