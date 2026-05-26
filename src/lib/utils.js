/**
 * cn() – merges Tailwind class names, drops falsy values.
 * Lightweight alternative to clsx + tailwind-merge for this project size.
 */
export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}
