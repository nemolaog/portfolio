export const dynamic = "force-static";
// Project a trefoil curve into rings and paint the distant strands first.
export function GET() {
  const { sin, cos, PI } = Math;
  const rings = Array.from({ length: 410 }, (_, i) => {
    const t = (i * 2 * PI) / 410;
    const x = 67 * (sin(t) + 2 * sin(2 * t)),
      y = 67 * (cos(t) - 2 * cos(2 * t));
    const dx = cos(t) + 4 * cos(2 * t),
      dy = -sin(t) + 4 * sin(2 * t);
    const z = -sin(3 * t),
      angle = (Math.atan2(dy, dx) * 180) / PI;
    const w =
      (58 * Math.abs(3 * cos(3 * t))) / Math.hypot(dx, dy, 3 * cos(3 * t)) + 1;
    const color = 219 + (x + 190) * 0.116;
    return {
      z,
      html:
        '<ellipse transform="translate(' +
        x.toFixed(1) +
        " " +
        y.toFixed(1) +
        ") rotate(" +
        angle.toFixed(1) +
        ')" rx="' +
        w.toFixed(1) +
        '" ry="58" fill="hsl(' +
        color +
        ' 85% 15%)" fill-opacity=".16" stroke="hsl(' +
        color +
        " 100% " +
        (67 + z * 12) +
        '%)"/>',
    };
  });
  const stars = Array.from(
    { length: 115 },
    (_, i) =>
      '<circle cx="' +
      ((i * 137) % 600) +
      '" cy="' +
      ((i * i * 71) % 593) +
      '" r="' +
      (i % 9 === 0 ? 1.7 : 0.8) +
      '" fill="#919eff"/>',
  ).join("");
  return new Response(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600">' +
      stars +
      '<g transform="translate(300 316) rotate(20)">' +
      rings
        .sort((a, b) => a.z - b.z)
        .map((r) => r.html)
        .join("") +
      "</g></svg>",
    { headers: { "Content-Type": "image/svg+xml" } },
  );
}
