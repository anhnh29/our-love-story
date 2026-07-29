// Shared visual for all generated PWA icon sizes (manifest icons + apple-icon).
// Renders with next/og's ImageResponse. Mirrors the login logo badge: a coral
// gradient with the couple's initials, so the installed app matches the theme.
import { COUPLE_INITIALS } from "@/lib/site";

export function appIconElement({
  size,
  maskable = false,
}: {
  size: number;
  maskable?: boolean;
}) {
  const initials = COUPLE_INITIALS;

  // Scale the glyph down for longer strings, and keep maskable icons inside the
  // safe ~80% center zone the OS may crop to a circle.
  const perChar = initials.length >= 4 ? 0.22 : initials.length === 3 ? 0.3 : 0.42;
  const fontSize = size * perChar * (maskable ? 0.85 : 1);

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        // Full-bleed coral gradient so maskable cropping still shows brand color.
        background: "linear-gradient(135deg, #FF9494, #FFD1D1)",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize,
          fontWeight: 700,
          color: "#ffffff",
          fontFamily: "system-ui, sans-serif",
          letterSpacing: -size * 0.01,
        }}
      >
        {initials}
      </div>
    </div>
  );
}
