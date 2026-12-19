# shadcn/ui and Tailwind rules for variants and the final build

## shadcn/ui
- **Context first.** `npx shadcn@latest info --json` tells you the framework, Tailwind version,
  aliases (`@/components/ui`, `@/lib/utils`), base library, icon library and installed
  components. Use those aliases and that icon library; do not invent paths.
- **Find before you write.** `npx shadcn@latest search <query>`, `view <name>` and `docs <name>`
  show what exists and how it is meant to be used. Prefer a documented component over custom markup.
- **Add with the CLI.** `npx shadcn@latest add <name>` (use `--dry-run` or `diff` to see changes
  to files you have customised). Never hand-copy component source.
- **Compose, do not fork.** Build screens from components (Card, Dialog, Tabs, Field, ToggleGroup,
  Sheet, DropdownMenu, ...). Use a component's own parts (`CardHeader`, `DialogFooter`) and its
  variants; extend with a new variant via `cva` rather than overriding classes everywhere.
- **Forms:** group label, control, description and error together (Field or Form parts); option
  sets use ToggleGroup or RadioGroup, not loose buttons.
- **Theming is variables.** Colours, radius and fonts live in CSS variables (`--primary`,
  `--muted-foreground`, `--radius`, often OKLCH in Tailwind v4). Use the semantic classes
  (`bg-primary`, `text-muted-foreground`, `border-border`); dark mode swaps the variables.

## Tailwind
- **Know the version.** v4: tokens in CSS with `@theme`, no JS config by default. v3:
  `tailwind.config.*` with `theme.extend`. Never mix their syntax.
- **Mobile first.** Unprefixed classes are the small-screen layout; `sm:`, `md:`, `lg:` add to it.
- **Tokens, not magic numbers.** Use the spacing and colour scale and the project's tokens. No
  hex in class names; no arbitrary values unless nothing in the scale fits.
- **Repeated class strings become components** (or a `cva` variant), not copy-paste.
- **States are visible:** `hover:`, `focus-visible:` (always a visible ring), `disabled:`,
  `aria-[invalid=true]:`, `data-[state=open]:` for Radix parts.
- **Dark mode** through the theme variables (or `dark:` only where a variable does not exist).
- **Layout:** flex for one axis, grid for two; `gap-*` over margins between siblings; `min-w-0`
  on flex children that hold long text; `truncate` or `line-clamp-*` for names that can be long.

## In the comparison board (mockups)
- The board uses the Tailwind Play CDN so it runs without a build. Paste the project's colour
  variables into `:root` and `.dark` and map them in the `tailwind.config` block, so `bg-primary`
  means the same thing as in the app.
- Mirror the real components' class names so the winner translates directly.
