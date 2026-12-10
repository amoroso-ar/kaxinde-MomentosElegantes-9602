---
name: "KAXINDE Office & Decor"
description: "Champagne, ivory, and deep espresso luxury editorial design system for KAXINDE Office & Decor, an event decoration platform in Angola."
---

## Overview

KAXINDE Office & Decor pairs cinematic composition with romantic floral photography. Designed for discerning clients in Angola planning weddings, milestone birthdays, engagements, baby showers, corporate galas, and bespoke celebrations, the interface feels like an international editorial atelier rather than a generic booking template.

The visual language pairs generous warm-ivory breathing room with photographs of floral centerpieces, sculptural architectural lighting, and crisp editorial serif headlines. Every interaction is calm, tactile, and unhurried, guiding visitors from visual inspiration to a tailored quote request, while giving administrators a composed, high-clarity workspace.

## Colors

The palette is anchored in warm Champagne, soft Ivory, and deep Espresso Brown, accented sparingly with Antique Gold. Surfaces step gently from crisp white cards (`surface-container-lowest`) over warm ivory (`surface`) and champagne-beige (`surface-container`), creating natural editorial separation without heavy borders.

- **Primary (`#543825`):** Deep Espresso Brown for primary actions, active navigation states, and authoritative editorial anchors.
- **Secondary (`#775A19`) & Gold Accent (`#C5A059`):** Warm Antique Gold for subtle highlights, active indicators, and refined luxury details.
- **Surfaces (`#FDF9F3` / `#F7F3ED` / `#F1EDE7`):** Ivory and soft champagne neutrals that let floral and event photography command attention.
- **Typography (`#1C1C18` / `#50453E`):** Deep charcoal-brown for high-contrast legibility and warm taupe for supporting metadata.

```yaml
colors:
  gold-accent: "#C5A059"
  champagne-tint: "#EAE0D0"
  ivory-tint: "#FAF6F0"
  success: "#2E6F40"
  on-success: "#FFFFFF"
  success-container: "#D8F3DC"
  on-success-container: "#143D20"
  warning: "#9A5B00"
  on-warning: "#FFFFFF"
  warning-container: "#FFE8C2"
  on-warning-container: "#4A2A00"
  light:
    primary: "#543825"
    on-primary: "#FFFFFF"
    primary-container: "#6E4F3A"
    on-primary-container: "#FFEDE4"
    secondary: "#775A19"
    on-secondary: "#FFFFFF"
    secondary-container: "#FED488"
    on-secondary-container: "#412D00"
    tertiary: "#264349"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#3E5A61"
    on-tertiary-container: "#D8F6FE"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FDF9F3"
    on-background: "#1C1C18"
    surface: "#FDF9F3"
    surface-dim: "#DDDAD4"
    surface-bright: "#FDF9F3"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F7F3ED"
    surface-container: "#F1EDE7"
    surface-container-high: "#EBE8E2"
    surface-container-highest: "#E6E2DC"
    on-surface: "#1C1C18"
    surface-variant: "#F0DFD6"
    on-surface-variant: "#50453E"
    outline: "#82746D"
    outline-variant: "#D4C3BB"
    inverse-surface: "#31302D"
    inverse-on-surface: "#F4F0EA"
    inverse-primary: "#E8BEA4"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#E8BEA4"
    on-primary: "#442A18"
    primary-container: "#6E4F3A"
    on-primary-container: "#EDC3A8"
    secondary: "#E9C176"
    on-secondary: "#412D00"
    secondary-container: "#604403"
    on-secondary-container: "#DAB36A"
    tertiary: "#AECCD4"
    on-tertiary: "#18343B"
    tertiary-container: "#3E5A61"
    on-tertiary-container: "#B2D0D8"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#141310"
    on-background: "#E6E2DC"
    surface: "#141310"
    surface-dim: "#141310"
    surface-bright: "#3A3935"
    surface-container-lowest: "#0F0E0B"
    surface-container-low: "#1C1C18"
    surface-container: "#20201C"
    surface-container-high: "#2B2A26"
    surface-container-highest: "#363531"
    on-surface: "#E6E2DC"
    surface-variant: "#50453E"
    on-surface-variant: "#D4C3BB"
    outline: "#9C8E86"
    outline-variant: "#50453E"
    inverse-surface: "#E6E2DC"
    inverse-on-surface: "#31302D"
    inverse-primary: "#785842"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

A classic editorial pairing from Google Fonts: **Playfair Display** for expressive, high-fashion display and section headlines, paired with **Raleway** for crisp, airy body copy, navigation, and form controls, and **Red Hat Mono** for tabular dates, reference codes, and financial estimates.

Every level above `32px` defines a dedicated `-mobile` counterpart so mobile and tablet viewports maintain dramatic editorial hierarchy without overflowing narrow screens.

```yaml
typography:
  display-lg:
    fontFamily: "Playfair Display"
    fontSize: 56px
    fontWeight: 500
    lineHeight: 62px
    letterSpacing: -0.75px
  display-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
    letterSpacing: -0.25px
  display-md:
    fontFamily: "Playfair Display"
    fontSize: 42px
    fontWeight: 500
    lineHeight: 48px
    letterSpacing: -0.5px
  display-md-mobile:
    fontFamily: "Playfair Display"
    fontSize: 28px
    fontWeight: 500
    lineHeight: 34px
    letterSpacing: -0.2px
  headline-lg:
    fontFamily: "Playfair Display"
    fontSize: 34px
    fontWeight: 500
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Playfair Display"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 30px
    letterSpacing: 0px
  headline-md:
    fontFamily: "Playfair Display"
    fontSize: 26px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: 0px
  headline-sm:
    fontFamily: "Playfair Display"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Raleway"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0.1px
  title-md:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.15px
  body-lg:
    fontFamily: "Raleway"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0.15px
  body-md:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0.2px
  body-sm:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 18px
    letterSpacing: 0.25px
  label-lg:
    fontFamily: "Raleway"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.5px
  label-md:
    fontFamily: "Raleway"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.6px
  label-sm:
    fontFamily: "Raleway"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.8px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

The system uses a **12-column editorial grid** on desktop (`max-width: 1280px`, `24px`–`32px` gutters), an **8-column adapted grid** on tablet (`768px`, `20px` gutters), and a **4-column fluid grid** on mobile (`390px`, `16px` gutters) with safe-area bottom clearance for the fixed 5-destination bottom navigation bar (`pb-24` on mobile and tablet).

- **Desktop Public Shell:** Horizontal top navigation bar (`72px` height) with brand mark, 5 primary links, and quote CTA, paired with a full editorial footer.
- **Mobile & Tablet Public Shell:** Compact top header (`56px`–`64px`) with brand mark and subtle language/demo badge, paired with a **fixed bottom navigation bar** featuring 5 destinations (*Início, Serviços, Galeria, Orçamento, Contactos*) with crisp icons, labels, and active gold/espresso indicator.
- **Administration Shell:** Dedicated workspace navigation—collapsible sidebar on desktop, compact top bar + bottom/drawer navigation on tablet and mobile.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** and **extra-diffused warm ambient shadows** (`rgba(84, 56, 37, 0.08)`), never harsh black drop shadows or thick borders. Hairline borders use `outline-variant` (`1px solid`) at low contrast to frame editorial cards, tables, and form inputs cleanly. Full-bleed photography uses subtle dark espresso-tinted scrims (`bg-light-scrim/55` to `bg-light-scrim/75`) wherever white text sits over imagery.

## Shapes

Architectural, tailored corners that feel bespoke rather than bubbly or SaaS-generic. Cards and editorial image frames use subtle `4px`–`8px` radii (`sm` / `DEFAULT`), form inputs use `4px` (`sm`), and primary buttons use crisp `2px`–`4px` architectural corners or refined pill shapes (`full`) exclusively for filter chips and status badges.

```yaml
rounded:
  none: 0px
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  full: 9999px
```

## Motion & Micro-interaction

Motion is unhurried, poised, and tactile—never bouncy or flashy. Interactive controls respond immediately (`150ms`), while editorial drawers, lightboxes, and detail panels glide smoothly (`300ms` cubic-bezier). Only `transform`, `opacity`, and color properties animate, respecting `prefers-reduced-motion`.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 300ms
    delay: 0ms
    timingFunction: cubic-bezier(0.22, 1, 0.36, 1)
  surface-exit:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Language:** Natural **Portuguese appropriate for Angola** (*Orçamento*, *Casamentos*, *Aniversários*, *Noivados*, *Chá de Bebé*, *Eventos Corporativos*, *Decoração Personalizada*, *Luanda*).
- **Tone:** Warm, poised, hospitable, and curated—never pushy or filled with generic marketing buzzwords.
- **Transparency:** All illustrative photographs, testimonials, sample prices, and company details are clearly marked with subtle *"Conteúdo Ilustrativo (Demo)"* or *"Projecto Ilustrativo"* indicators.
- **Scope:** Strictly event decoration services; **never include bouquets or cakes** anywhere in copy, services, forms, or gallery items.
- **Labels & Formatting:** Action-oriented verb labels (*Solicitar Orçamento*, *Explorar Serviços*, *Enviar Pedido*). Dates use `DD/MM/AAAA`, currency uses Angolan Kwanza (`Kz`) where illustrative pricing appears, and phone numbers follow `+244 9XX XXX XXX`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`

## Aplicação web Fase 1
Hero com o único MP4 fornecido pelo cliente, otimizado localmente e sem áudio. O poster local é o primeiro fotograma; serve também de alternativa estática quando a ligação é lenta, há economia de dados, há preferência por movimento reduzido ou o vídeo não carrega. A sobreposição espresso protege a leitura, com foco horizontal no desktop/tablet e vertical no mobile. O cartão do estudo floral usa fotografia, sem 3D. Breakpoints: mobile < 768 px, tablet 768–1023 px, desktop ≥ 1024 px. No admin: painel com navegação lateral em desktop e barra com acesso a todas as rotas em mobile/tablet. O conteúdo de demonstração é sempre identificado. Interacções sem serviços remotos. O ZIP não continha as folhas de componentes referidas na documentação; os próprios HTML são a referência para esses padrões.

## Actualização Fase 1 — KAXINDE, Luena
O Hero mantém o filme e o poster a toda a largura, com texto alinhado à esquerda sobre um degradê espresso. Sem cartão floral em qualquer largura. As fotografias existentes são apresentadas como referências de decoração, não como portefólio de trabalhos. Mantêm-se a tipografia, a paleta, os logótipos originais e a navegação aprovados. No painel, as secções de conteúdos reutilizam os estilos de formulários e painéis existentes e assinalam as alterações temporárias.
