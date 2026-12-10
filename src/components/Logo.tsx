/**
 * Oser Tours logo: fine-line felucca sailing in front of the rising sun,
 * with the brand name in spaced capitals and an optional second word under it.
 *
 * Colours come from CSS: the lines use `currentColor`, the sun arc uses
 * `--logo-sun`, the small word uses `--logo-sub`. That way the same logo
 * works on the dark hero, the white header and the footer.
 */

export function LogoMark({ size = 40, stroke, title }: { size?: number; stroke?: number; title?: string }) {
  // Thin lines vanish at small sizes, so they get heavier as the logo shrinks.
  const sw = stroke ?? (size >= 64 ? 2.2 : size >= 40 ? 3 : size >= 28 ? 4 : 5);
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className="logo-svg"
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
    >
      <path d="M19 73 A31 31 0 0 1 81 73" fill="none" stroke="var(--logo-sun, #B0643A)" strokeWidth={sw} strokeLinecap="round" />
      <path d="M52 70 L52 40 M29 67 L72 12" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" />
      <path d="M33 63 L70 16 Q67 46 55 68 Z" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinejoin="round" />
      <path d="M25 70 Q50 80 77 70 L73 76.5 Q50 84 29 76.5 Z" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinejoin="round" />
      <path d="M12 86 C20 82.5 28 82.5 36 86 S52 89.5 60 86 S76 82.5 88 86" fill="none" stroke="currentColor" strokeWidth={sw} strokeLinecap="round" />
    </svg>
  );
}

/** Splits "Oser Tours" into the big word and the small word under it. */
export function brandParts(brandName: string) {
  const [first, ...rest] = (brandName || "Oser Tours").trim().split(/\s+/);
  return { name: first, sub: rest.join(" ") };
}

export function Logo({
  brandName,
  showSub = true,
  size = 44,
  divider = true,
}: {
  brandName: string;
  showSub?: boolean;
  size?: number;
  divider?: boolean;
}) {
  const { name, sub } = brandParts(brandName);
  return (
    <span className="brand" style={{ ["--logo-size" as string]: `${size}px` }}>
      <LogoMark size={size} />
      {divider && <span className="brand-divider" aria-hidden="true" />}
      <span className="brand-word">
        <span className="brand-name">{name}</span>
        {showSub && sub && <span className="brand-sub">{sub}</span>}
      </span>
    </span>
  );
}
