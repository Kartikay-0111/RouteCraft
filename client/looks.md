# 🏎️ Formula 1 Design System — AI Component Guide

> Use this document as the single source of truth when building UI components for this project. Follow every rule strictly.

---

## 🎨 Colour Palette

| Token Name         | Hex       | Usage                                              |
|--------------------|-----------|----------------------------------------------------|
| `--color-carbon`   | `#111111` | Primary background, navbars, dark surfaces         |
| `--color-steel`    | `#6C757D` | Muted text, secondary surfaces, borders, disabled  |
| `--color-gold`     | `#D4AF37` | Accent, highlights, badges, podium elements, CTA   |
| `--color-racing-red` | `#E10600` | Danger, alerts, primary action buttons, highlights |
| `--color-white-smoke` | `#F5F5F5` | Light backgrounds, card surfaces, text on dark     |

### Tailwind CSS Config Extension

Add this to `tailwind.config.ts`:

```ts
theme: {
  extend: {
    colors: {
      carbon: '#111111',
      steel: '#6C757D',
      gold: '#D4AF37',
      'racing-red': '#E10600',
      'white-smoke': '#F5F5F5',
    },
  },
},
```

### CSS Custom Properties

Add to your `globals.css`:

```css
:root {
  --color-carbon: #111111;
  --color-steel: #6C757D;
  --color-gold: #D4AF37;
  --color-racing-red: #E10600;
  --color-white-smoke: #F5F5F5;
}
```

---

## 🔤 Typography — Formula 1 Fonts

This project uses the **official Formula 1 font family**. Load them via the F1 CDN or self-host.

### Font Family

| Weight / Style     | Font Name              | Use Case                          |
|--------------------|------------------------|-----------------------------------|
| Black (900)        | `Formula1-Bold`        | Hero headings, section titles     |
| Bold (700)         | `Formula1-Bold`        | Subheadings, card titles          |
| Regular (400)      | `Formula1-Regular`     | Body text, descriptions           |
| Wide               | `Formula1-Wide`        | Display text, stats, numbers      |

### Font-Face Declaration (globals.css)

```css
@font-face {
  font-family: 'Formula1';
  src: url('/fonts/Formula1-Regular.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
}

@font-face {
  font-family: 'Formula1';
  src: url('/fonts/Formula1-Bold.woff2') format('woff2');
  font-weight: 700 900;
  font-style: normal;
}

@font-face {
  font-family: 'Formula1Wide';
  src: url('/fonts/Formula1-Wide.woff2') format('woff2');
  font-weight: 400;
  font-style: normal;
}
```

### Tailwind Font Config

```ts
fontFamily: {
  f1: ['Formula1', 'sans-serif'],
  'f1-wide': ['Formula1Wide', 'sans-serif'],
},
```

### Typography Scale

| Element      | Classes                                           |
|--------------|---------------------------------------------------|
| H1 (Hero)    | `font-f1 font-black text-5xl md:text-7xl uppercase tracking-tight` |
| H2           | `font-f1 font-bold text-3xl md:text-4xl uppercase tracking-tight`  |
| H3           | `font-f1 font-bold text-xl uppercase`             |
| Body         | `font-f1 text-base font-normal`                   |
| Stat/Number  | `font-f1-wide text-4xl font-bold`                 |
| Label/Caption| `font-f1 text-sm uppercase tracking-widest text-steel` |

---

## 🧩 shadcn/ui Theme Mapping

When using shadcn/ui components, override their CSS variables in `globals.css` to match the F1 palette:

```css
/* Light mode (white-smoke base) */
:root {
  --background: 0 0% 96%; /* #F5F5F5 */
  --foreground: 0 0% 7%;  /* #111111 */
  --card: 0 0% 100%;
  --card-foreground: 0 0% 7%;
  --popover: 0 0% 100%;
  --popover-foreground: 0 0% 7%;
  --primary: 0 93% 44%;   /* #E10600 racing-red */
  --primary-foreground: 0 0% 96%;
  --secondary: 208 8% 45%; /* #6C757D steel */
  --secondary-foreground: 0 0% 96%;
  --muted: 208 8% 45%;
  --muted-foreground: 0 0% 60%;
  --accent: 44 65% 52%;   /* #D4AF37 gold */
  --accent-foreground: 0 0% 7%;
  --destructive: 0 93% 44%;
  --destructive-foreground: 0 0% 96%;
  --border: 208 8% 45%;
  --input: 208 8% 45%;
  --ring: 0 93% 44%;
  --radius: 0.125rem; /* Sharp corners — F1 aesthetic */
}

/* Dark mode (carbon base) */
.dark {
  --background: 0 0% 7%;   /* #111111 */
  --foreground: 0 0% 96%;  /* #F5F5F5 */
  --card: 0 0% 10%;
  --card-foreground: 0 0% 96%;
  --primary: 0 93% 44%;
  --primary-foreground: 0 0% 96%;
  --secondary: 208 8% 45%;
  --secondary-foreground: 0 0% 96%;
  --muted: 0 0% 15%;
  --muted-foreground: 0 0% 60%;
  --accent: 44 65% 52%;
  --accent-foreground: 0 0% 7%;
  --border: 0 0% 20%;
  --input: 0 0% 15%;
  --ring: 0 93% 44%;
}
```

> **Key aesthetic note:** Use `--radius: 0.125rem` (near-square corners). F1 UI is sharp, angular, and precise — avoid round/pill shapes unless specifically for badges.

---

## 🧱 Component Patterns

### Button Variants

```tsx
// Primary — Racing Red CTA
<Button className="bg-racing-red hover:bg-racing-red/90 text-white-smoke font-f1 font-bold uppercase tracking-widest rounded-none px-8 py-3">
  Start Now
</Button>

// Gold Accent
<Button className="bg-gold hover:bg-gold/90 text-carbon font-f1 font-bold uppercase tracking-widest rounded-none px-8 py-3">
  View Results
</Button>

// Ghost / Outline
<Button variant="outline" className="border-steel text-white-smoke font-f1 uppercase tracking-widest rounded-none hover:border-racing-red hover:text-racing-red bg-transparent">
  Learn More
</Button>
```

---

### Card

```tsx
// Dark card — use on white-smoke background
<Card className="bg-carbon border border-steel/30 rounded-none shadow-none">
  <CardHeader>
    <CardTitle className="font-f1 font-bold uppercase text-white-smoke tracking-tight">
      Race Results
    </CardTitle>
  </CardHeader>
  <CardContent className="font-f1 text-steel">
    Content goes here.
  </CardContent>
</Card>

// Light card — use on carbon background
<Card className="bg-white-smoke border-0 rounded-none shadow-none">
  <CardContent className="font-f1 text-carbon">
    Content goes here.
  </CardContent>
</Card>
```

---

### Badge

```tsx
// Position badge (podium)
<Badge className="bg-gold text-carbon font-f1-wide font-bold rounded-none px-3 py-1 text-sm uppercase">
  P1
</Badge>

// Status badge
<Badge className="bg-racing-red text-white-smoke font-f1 rounded-none uppercase tracking-widest text-xs">
  Live
</Badge>

// Neutral badge
<Badge className="bg-steel text-white-smoke font-f1 rounded-none uppercase tracking-widest text-xs">
  Retired
</Badge>
```

---

### Navbar

```tsx
<nav className="w-full bg-carbon border-b border-racing-red border-b-2 px-6 py-4 flex items-center justify-between">
  <span className="font-f1-wide font-bold text-white-smoke uppercase text-xl tracking-widest">
    FORMULA<span className="text-racing-red">1</span>
  </span>
  <div className="flex gap-8">
    {['Schedule', 'Drivers', 'Teams', 'Results'].map(item => (
      <a key={item} className="font-f1 text-steel hover:text-gold uppercase text-sm tracking-widest transition-colors">
        {item}
      </a>
    ))}
  </div>
</nav>
```

---

### Stat/Counter Block

```tsx
<div className="flex flex-col items-center bg-carbon border-t-4 border-racing-red p-6 gap-1">
  <span className="font-f1-wide text-5xl font-bold text-white-smoke">23</span>
  <span className="font-f1 text-steel uppercase text-xs tracking-widest">Races</span>
</div>
```

---

### Divider / Section Separator

```tsx
// Red rule — use between major sections
<div className="w-full h-[3px] bg-racing-red my-8" />

// Gold rule — use for premium/featured sections
<div className="w-16 h-[3px] bg-gold mb-6" />
```

---

### Hero Section Pattern

```tsx
<section className="relative bg-carbon min-h-[80vh] flex flex-col justify-center px-8 md:px-24">
  {/* Background accent line */}
  <div className="absolute left-0 top-0 h-full w-[3px] bg-racing-red" />
  
  <p className="font-f1 text-steel uppercase text-sm tracking-widest mb-4">
    Season 2025
  </p>
  <h1 className="font-f1 font-black text-white-smoke uppercase text-6xl md:text-8xl leading-none tracking-tighter mb-6">
    Built For<br /><span className="text-racing-red">Speed</span>
  </h1>
  <p className="font-f1 text-steel text-lg max-w-xl mb-10">
    Every millisecond counts. Every decision shapes the race.
  </p>
  <Button className="w-fit bg-racing-red hover:bg-racing-red/90 text-white font-f1 font-bold uppercase tracking-widest rounded-none px-10 py-4 text-base">
    Explore Now
  </Button>
</section>
```

---

### Table (Race Results)

```tsx
<Table className="font-f1">
  <TableHeader>
    <TableRow className="bg-carbon border-b-2 border-racing-red">
      <TableHead className="text-gold uppercase tracking-widest text-xs font-bold">Pos</TableHead>
      <TableHead className="text-gold uppercase tracking-widest text-xs font-bold">Driver</TableHead>
      <TableHead className="text-gold uppercase tracking-widest text-xs font-bold">Team</TableHead>
      <TableHead className="text-gold uppercase tracking-widest text-xs font-bold text-right">Time</TableHead>
    </TableRow>
  </TableHeader>
  <TableBody>
    <TableRow className="border-b border-steel/20 hover:bg-steel/10">
      <TableCell className="text-gold font-f1-wide font-bold">1</TableCell>
      <TableCell className="text-white-smoke font-bold">M. VERSTAPPEN</TableCell>
      <TableCell className="text-steel">Red Bull Racing</TableCell>
      <TableCell className="text-white-smoke text-right">1:32.456</TableCell>
    </TableRow>
  </TableBody>
</Table>
```

---

### Input / Form Fields

```tsx
<div className="flex flex-col gap-1">
  <label className="font-f1 text-steel uppercase text-xs tracking-widest">
    Driver Name
  </label>
  <Input
    className="bg-carbon border border-steel/40 rounded-none text-white-smoke font-f1 
               focus:border-racing-red focus:ring-0 placeholder:text-steel/50"
    placeholder="Enter name..."
  />
</div>
```

---

## 📐 Design Rules

1. **Corners are sharp.** Use `rounded-none` everywhere. Never use `rounded-full` or `rounded-xl` unless for avatar images only.
2. **Uppercase text.** All headings, labels, nav items, and buttons must be `uppercase`.
3. **Letter spacing.** Labels and captions use `tracking-widest`. Headings use `tracking-tight` or `tracking-tighter`.
4. **Dark-first.** Design primarily for dark mode (`bg-carbon` backgrounds). Light surfaces (`bg-white-smoke`) are used for contrast cards.
5. **Red as action.** `racing-red` is reserved for CTAs, live indicators, alerts, and active states.
6. **Gold as premium.** `gold` is for podium, achievements, featured content, and accent lines.
7. **Steel for secondary.** `steel` is for muted text, secondary info, disabled states, and subtle borders.
8. **No shadows.** Prefer `border` over `shadow`. If shadow is needed, use only `shadow-sm`.
9. **Borders as dividers.** Use `border-racing-red` for primary section borders. Use `border-steel/30` for subtle separators.
10. **Spacing is generous.** Use at least `py-16` for sections. Don't crowd the layout.

---

## 🗂️ Recommended shadcn/ui Components to Install

```bash
npx shadcn@latest add button card badge input table navbar separator tabs dialog sheet
```

---

## 📁 File Structure Conventions

```
src/
├── components/
│   ├── ui/           ← shadcn auto-generated (don't edit directly)
│   ├── layout/       ← Navbar, Footer, PageWrapper
│   ├── race/         ← Race-specific components (ResultsTable, DriverCard, etc.)
│   └── shared/       ← StatBlock, SectionHeader, Divider
├── styles/
│   └── globals.css   ← All CSS variables + font-face declarations
└── lib/
    └── utils.ts      ← cn() utility
```

---

## ✅ Quick Reference — Colour Usage

| Situation                     | Color to Use         |
|-------------------------------|----------------------|
| Page / app background         | `carbon (#111111)`   |
| Card surface (on dark bg)     | `white-smoke (#F5F5F5)` or `carbon` with border |
| Primary CTA button            | `racing-red (#E10600)` |
| Accent / premium highlight    | `gold (#D4AF37)`     |
| Body text on dark             | `white-smoke (#F5F5F5)` |
| Secondary / muted text        | `steel (#6C757D)`    |
| Danger / live / error         | `racing-red (#E10600)` |
| Section border accent         | `racing-red` (left or bottom border) |
| Podium / achievement badge    | `gold (#D4AF37)`     |
| Disabled / inactive           | `steel (#6C757D)`    |