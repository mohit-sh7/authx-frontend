# AuthX design system

Source: [UI/UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill). Query: `authentication identity security dashboard` with density 8, motion 3, variance 4. Generator result: **Minimalism & Swiss Style / App Shell**.

- **Layout:** Sidebar and compact toolbars, then a KPI strip, inventory or analytics, and a related detail panel. Keep section titles descriptive; avoid marketing banners inside the console.
- **Typography:** Fira Code for headings, identifiers and values; Fira Sans for form and UI text. Use normal UI text at 14px or above. Reserve 12px for compact metadata and chart axes.
- **Color:** Vault navy (`#0F172A`, `#1E3A5F`, `#192134`) with a green action accent. Use the theme tokens in `src/styles/globals.css`: darken green for light-mode text and buttons, use mint on dark surfaces, and pair color with labels for status.
- **Surfaces:** Crisp borders, small corner radii, restrained elevation. Keep dark and light modes readable independently.
- **Motion:** Short, non-blocking transitions with reduced-motion alternatives. Use existing CSS and Motion rather than adding an animation runtime.
- **Interaction:** Keep page search keyboard-accessible. Show result counts and a clear empty state for filtered tables. Use associated form labels and keep demo credentials fillable without manual transcription.
