// Shared visual for all generated PWA icon sizes (manifest icons + apple-icon).
// Renders with next/og's ImageResponse, so no binary icon assets need to be
// supplied or checked into the repo — swap this for real branded artwork
// whenever the story has one.
const BACKGROUND = "#111111";
const FOREGROUND = "#ffffff";

export function appIconElement({
  size,
  maskable = false,
}: {
  size: number;
  maskable?: boolean;
}) {
  // Maskable icons get cropped to a circle/rounded-square by the OS, so the
  // glyph must sit inside the safe ~80% center zone or it gets clipped.
  const contentSize = maskable ? size * 0.7 : size * 0.6;

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: BACKGROUND,
      }}
    >
      <div
        style={{
          fontSize: contentSize,
          fontWeight: 700,
          color: FOREGROUND,
          fontFamily: "system-ui, sans-serif",
        }}
      >
        O
      </div>
    </div>
  );
}
