/**
 * The signature texture: faint horizontal lines like the layers of a real
 * 3D print. Render once per SVG and fill shapes with `url(#<id>)`.
 */
export function LayerLinesPattern({ id }: { id: string }) {
  return (
    <defs>
      <pattern id={id} width="6" height="3.2" patternUnits="userSpaceOnUse">
        <rect width="6" height="1.1" fill="var(--color-layer)" />
      </pattern>
    </defs>
  );
}
