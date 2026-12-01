// Tiny class joiner replacing shadcn's cn() (clsx and tailwind-merge were rejected in dependencies.md).
export function cn(...parts) {
  return parts.flat().filter(Boolean).join(' ');
}
