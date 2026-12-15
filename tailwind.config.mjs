/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,ts,tsx,md}'],
  theme: {
    extend: {
      /**
       * Typography.
       *
       * `sans` is the font for everything: body text and form controls.
       * It leads with the Arabic face of IBM Plex Sans because the product is
       * Arabic-first, then the Latin face, so a mixed-language screen — an Arabic
       * label beside a Latin invoice number — reads as one system rather than two
       * fonts stitched together. This is the same stack the DGA design system itself
       * declares, so a DGA control and an arodoo control sit at the same baseline.
       */
      fontFamily: {
        sans: [
          'IBM Plex Sans Arabic',
          'IBM Plex Sans',
          'Noto Sans Arabic',
          'system-ui',
          '-apple-system',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'sans-serif',
        ],
        mono: ['IBM Plex Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },

      /**
       * The DGA palette, exposed to Tailwind as `bg-saudi-600`, `text-gold-700`, and so on.
       *
       * The values live in `index.css` as CSS custom properties rather than being
       * repeated here: a colour written twice is two colours once one of them is
       * edited, and the CSS file is what the PDF renderer and any non-Tailwind surface
       * read too.
       *
       * `rgb(var(--…) / <alpha-value>)` would let opacity modifiers work, but only if the
       * custom properties were stored as bare channel triples. They are stored as hex
       * because they are read by `rgb(var(--x))` in plain CSS elsewhere, and a hex token
       * is legible to the next person who opens the file.
       */
      colors: {
        /**
         * Primary — Saudi flag green.
         *
         * Step 600 is the base because it is the lightest step that carries white text
         * at body sizes (4.75:1, AA). Lighter steps are surfaces,
         * darker steps are borders, hover and pressed states. Anything 500 or lighter
         * fails as text and must not be used for a label.
         */
        saudi: {
          25: 'var(--color-saudi-25)',
          50: 'var(--color-saudi-50)',
          100: 'var(--color-saudi-100)',
          200: 'var(--color-saudi-200)',
          300: 'var(--color-saudi-300)',
          400: 'var(--color-saudi-400)',
          500: 'var(--color-saudi-500)',
          600: 'var(--color-saudi-600)',
          700: 'var(--color-saudi-700)',
          800: 'var(--color-saudi-800)',
          900: 'var(--color-saudi-900)',
          950: 'var(--color-saudi-950)',
        },

        /**
         * Secondary — gold. Prestige, luxury and exclusivity: highlights, badges and
         * awards. Deliberately NOT the action colour.
         *
         * Gold 600 cannot carry white text (about 2.2:1), so it is never a button fill and
         * never a text colour on white. Use gold 800 (5.5:1) for the cases
         * where gold must be legible as text.
         */
        gold: {
          25: 'var(--color-gold-25)',
          50: 'var(--color-gold-50)',
          100: 'var(--color-gold-100)',
          200: 'var(--color-gold-200)',
          300: 'var(--color-gold-300)',
          400: 'var(--color-gold-400)',
          500: 'var(--color-gold-500)',
          600: 'var(--color-gold-600)',
          700: 'var(--color-gold-700)',
          800: 'var(--color-gold-800)',
          900: 'var(--color-gold-900)',
          950: 'var(--color-gold-950)',
        },

        /**
         * Secondary — lavender. Calmness and balance: soft visual accents, empty-state
         * artwork, informational surfaces. Like gold it is an accent, never the action
         * colour; 700 is the first step legible as text on white.
         */
        lavender: {
          25: 'var(--color-lavender-25)',
          50: 'var(--color-lavender-50)',
          100: 'var(--color-lavender-100)',
          200: 'var(--color-lavender-200)',
          300: 'var(--color-lavender-300)',
          400: 'var(--color-lavender-400)',
          500: 'var(--color-lavender-500)',
          600: 'var(--color-lavender-600)',
          700: 'var(--color-lavender-700)',
          800: 'var(--color-lavender-800)',
          900: 'var(--color-lavender-900)',
          950: 'var(--color-lavender-950)',
        },

        /**
         * Neutral — black, white and the gray scale 50..950.
         *
         * This is the DGA neutral palette, and it replaces Tailwind's default `slate`.
         * `slate` was never a DGA colour, and the two scales drifting apart is how a
         * design system stops being one. Step 600 is the first step legible as body
         * text on white; 500 passes only for large text and UI boundaries; 400 and
         * lighter are decoration and borders only.
         */
        neutral: {
          25: 'var(--color-neutral-25)',
          50: 'var(--color-neutral-50)',
          100: 'var(--color-neutral-100)',
          200: 'var(--color-neutral-200)',
          300: 'var(--color-neutral-300)',
          400: 'var(--color-neutral-400)',
          500: 'var(--color-neutral-500)',
          600: 'var(--color-neutral-600)',
          700: 'var(--color-neutral-700)',
          800: 'var(--color-neutral-800)',
          900: 'var(--color-neutral-900)',
          950: 'var(--color-neutral-950)',
        },

        /**
         * The arodoo brand palette from the old arodoo.com (values in `global.css`).
         * `arodoo` is the identity green and carries white text; `arodoo-light` is a signal
         * colour for dots, lines and glows, never text on white.
         */
        arodoo: {
          DEFAULT: 'var(--color-arodoo-green)',
          dark: 'var(--color-arodoo-dark)',
          light: 'var(--color-arodoo-light)',
          soft: 'var(--color-arodoo-soft)',
          mist: 'var(--color-arodoo-mist)',
          line: 'var(--color-arodoo-line)',
          gold: 'var(--color-arodoo-gold)',
          blue: 'var(--color-arodoo-blue)',
        },

        /**
         * Semantic aliases — what components reference.
         *
         * These sit at the TOP LEVEL of the colour map on purpose. Nesting them under a
         * `semantic` key emits `text-semantic-danger`, which no component writes, so
         * every semantic utility silently produced no CSS at all: error text, success
         * badges, invalid-field borders and balance-state tints all fell back to the
         * inherited colour. Flat names are what the components already use, so the
         * utilities and the markup agree again.
         *
         * Every value below clears 4.5:1 against BOTH white and its own surface, so a
         * component can pair the solid with the surface and stay AA at any body size.
         */
        success: 'var(--color-success)',
        'success-surface': 'var(--color-success-surface)',
        'success-border': 'var(--color-success-border)',
        warning: 'var(--color-warning)',
        'warning-surface': 'var(--color-warning-surface)',
        'warning-border': 'var(--color-warning-border)',
        danger: 'var(--color-danger)',
        'danger-surface': 'var(--color-danger-surface)',
        'danger-fill': {
          DEFAULT: 'var(--color-danger-fill)',
          hover: 'var(--color-danger-fill-hover)',
          active: 'var(--color-danger-fill-active)',
        },
        'danger-border': 'var(--color-danger-border)',
        info: 'var(--color-info)',
        'info-surface': 'var(--color-info-surface)',
        'info-border': 'var(--color-info-border)',

        /**
         * Brand — the identity colour. The shell, the navigation, anything that says
         * "this is a Saudi system". Same green as `primary`, named for its role rather
         * than its role being re-derived at each call site.
         */
        brand: {
          DEFAULT: 'var(--color-brand)',
          hover: 'var(--color-brand-hover)',
          active: 'var(--color-brand-active)',
          surface: 'var(--color-brand-surface)',
          border: 'var(--color-brand-border)',
          text: 'var(--color-brand-text)',
        },

        /**
         * Primary — the action colour. High-emphasis buttons, the one thing on a
         * screen that wants to be pressed. Green with a white label (4.75:1).
         */
        primary: {
          DEFAULT: 'var(--color-primary)',
          hover: 'var(--color-primary-hover)',
          active: 'var(--color-primary-active)',
          surface: 'var(--color-primary-surface)',
          border: 'var(--color-primary-border)',
          text: 'var(--color-primary-text)',
        },

        /**
         * Canvas and ink, named so a component never reaches for a palette step to
         * mean "a card" or "a border" or "muted copy".
         */
        surface: 'var(--color-surface)',
        'surface-muted': 'var(--color-surface-muted)',
        'surface-sunken': 'var(--color-surface-sunken)',
        'surface-inverse': 'var(--color-surface-inverse)',
        ink: 'var(--color-text)',
        'ink-muted': 'var(--color-text-muted)',
        'ink-subtle': 'var(--color-text-subtle)',
        'ink-inverted': 'var(--color-text-inverted)',
        scrim: 'var(--color-scrim)',

        /**
         * `border-border` is the hairline separator; `border-border-strong` is a control
         * boundary and clears 3:1. Without this entry both utilities emitted no CSS and
         * every field fell back to Tailwind's default border colour.
         */
        border: {
          DEFAULT: 'var(--color-border)',
          strong: 'var(--color-border-strong)',
        },
      },

      /** DGA radius scale: controls 4, panels 8, cards/dialogs 16. */
      borderRadius: {
        none: '0',
        xs: '2px',
        sm: '4px',
        DEFAULT: '4px',
        md: '8px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },

      /** Content widths of the old site: 80rem for pages, 48rem for reading. */
      maxWidth: {
        page: '80rem',
      },

      /** DGA elevation, defined once in index.css. */
      boxShadow: {
        xs: 'var(--shadow-xs)',
        sm: 'var(--shadow-sm)',
        DEFAULT: 'var(--shadow-sm)',
        md: 'var(--shadow-md)',
        lg: 'var(--shadow-lg)',
        xl: 'var(--shadow-xl)',
        '2xl': 'var(--shadow-2xl)',
        '3xl': 'var(--shadow-3xl)',
      },
    },
  },
  plugins: [],
};
