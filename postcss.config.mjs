// Source: tailwindcss.com/docs/guides/nextjs (verified 2026-06-09)
// Tailwind v4 uses the @tailwindcss/postcss plugin, not the old `tailwindcss` plugin.
// Without this file, @import "tailwindcss" in globals.css is a no-op (Pitfall 3).
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
