// Decorative SVG icons replacing the symbol glyphs the page used to render as
// text (↘ → ↗ ⌕ ×). Every icon inherits colour via `currentColor` and is sized
// in px by the caller so it keeps the optical weight of the glyph it replaced.
//
// All of them are decorative: the surrounding element already carries the
// accessible name (`aria-label` on buttons, link text on anchors), so each svg
// is hidden from assistive tech rather than announced twice.

type IconProps = {
  /** Rendered edge length in px. Matches the glyph it stands in for. */
  size?: number;
};

function iconProps(size: number) {
  return {
    className: "icon",
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    focusable: "false" as const,
  };
}

/** Replaces ↘ — "go down to the collection". */
export function ArrowDownRight({ size = 14 }: Readonly<IconProps>) {
  return (
    <svg {...iconProps(size)}>
      <path d="M6 6l12 12" />
      <path d="M18 11v7h-7" />
    </svg>
  );
}

/** Replaces ↗ — "opens a record / leaves the page". */
export function ArrowUpRight({ size = 14 }: Readonly<IconProps>) {
  return (
    <svg {...iconProps(size)}>
      <path d="M6 18L18 6" />
      <path d="M11 6h7v7" />
    </svg>
  );
}

/** Replaces → — "continue reading". */
export function ArrowRight({ size = 14 }: Readonly<IconProps>) {
  return (
    <svg {...iconProps(size)}>
      <path d="M4 12h15" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

/** Replaces ⌕ — the collection search field. */
export function SearchIcon({ size = 16 }: Readonly<IconProps>) {
  return (
    <svg {...iconProps(size)}>
      <circle cx="11" cy="11" r="7" />
      <path d="M16.5 16.5L21 21" />
    </svg>
  );
}

/** Replaces × — dismisses the record dialog. */
export function CloseIcon({ size = 16 }: Readonly<IconProps>) {
  return (
    <svg {...iconProps(size)}>
      <path d="M6 6l12 12" />
      <path d="M18 6L6 18" />
    </svg>
  );
}
