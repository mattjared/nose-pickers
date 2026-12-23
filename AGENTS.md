# Nose Pickers project instructions

## Product and platform

- Use **Next.js** for the web application and **eve** for agent features. Deploy and operate the project with Vercel products.
- Use **Tailwind CSS** for interface styling. Prefer the project's existing Tailwind setup and shared tokens; do not add a second styling system for new UI.
- Prefer Vercel's first-party tools and services when a technical choice is needed. Keep integrations and infrastructure inside the Vercel ecosystem unless the user asks otherwise.
- Use **Better Auth** for app sign-in. Use **Supabase only for Postgres**, connected through Vercel's Marketplace integration; do not use Supabase Auth or browser-side Supabase clients.
- Keep database access and authorization checks in server-only Next.js code. Never send database credentials to the browser.
- Add sports and scores through the admin panel. Do not add a sports data provider unless the user asks for automatic schedules or results.
- Use pnpm, matching this repository's lockfile.

## Visual direction

Make Nose Pickers feel clean, calm, precise, and finished. Use Vercel's restrained design language as the baseline, adapted to the product rather than copied mechanically.

- Start with a near-white canvas (`#FAFAFA`), white surfaces, near-black primary text (`#171717`), and restrained gray secondary text. Use Vercel blue (`#0072F5`) for interactive emphasis and visible focus states. Use other colors only when they communicate real status or data.
- Use Geist Sans for interface text and Geist Mono for code or technical values. Keep most text at regular or medium weight; reserve semibold for prominent headings.
- Build hierarchy with typography, alignment, and whitespace. Use a consistent 4px spacing rhythm, generous section spacing, and a readable content width. Make layouts responsive from narrow mobile screens through desktop.
- Keep controls compact and consistent: around 32–40px high, 6px corner radius by default, and up to 12px for cards or panels. Use pill shapes only for tags and compact status labels.
- Prefer subtle shadow rings for surface boundaries and light elevation when useful. Avoid heavy outlines, ornamental dividers, decorative gradients, and color used only for decoration.
- Give hover, active, disabled, and keyboard-focus states clear feedback. Use a high-contrast double focus ring (light inner ring and blue outer ring); preserve native semantics and keyboard access.
- Keep motion subtle and purposeful. Respect reduced-motion preferences and avoid movement as the only interaction feedback.
- Use real product content, concise labels, and clear empty, loading, and error states. Avoid placeholder copy and ornamental UI that does not help a user complete a task.
- Check each page at mobile and desktop widths. Aim for a deliberate visual hierarchy, consistent alignment, and no clipping or awkward wrapping.

## Reference

Use the Vercel design language reference for additional examples and token details:

https://raw.githubusercontent.com/educlopez/design-bites/refs/heads/main/design-mds/vercel.com/DESIGN.md

Treat it as a visual reference, not a requirement to reproduce Vercel's website exactly. Preserve usability, accessibility, and the specific needs of Nose Pickers when applying it.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
