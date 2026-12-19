// Draws a woven-looking swatch as inline SVG, so the demo needs no product photos.
export function swatch([base, accent], pattern, id) {
  const p = `p-${id}`;
  const defs = {
    checks: `<pattern id="${p}" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="${base}"/><path d="M0 12h24M12 0v24" stroke="${accent}" stroke-width="2" opacity=".55"/></pattern>`,
    ikat: `<pattern id="${p}" width="40" height="40" patternUnits="userSpaceOnUse"><rect width="40" height="40" fill="${base}"/><path d="M20 4l14 16-14 16L6 20z" fill="none" stroke="${accent}" stroke-width="5" stroke-dasharray="6 3"/></pattern>`,
    grid: `<pattern id="${p}" width="10" height="10" patternUnits="userSpaceOnUse"><rect width="10" height="10" fill="${accent}"/><rect width="6" height="6" fill="${base}"/></pattern>`,
    dots: `<pattern id="${p}" width="18" height="18" patternUnits="userSpaceOnUse"><rect width="18" height="18" fill="${base}"/><circle cx="9" cy="9" r="2.6" fill="${accent}"/></pattern>`,
    stripes: `<pattern id="${p}" width="16" height="16" patternUnits="userSpaceOnUse"><rect width="16" height="16" fill="${base}"/><rect width="4" height="16" fill="${accent}" opacity=".7"/></pattern>`,
    brocade: `<pattern id="${p}" width="44" height="44" patternUnits="userSpaceOnUse"><rect width="44" height="44" fill="${base}"/><path d="M22 8c6 6 6 10 0 14-6-4-6-8 0-14zM22 22c6 6 6 10 0 14-6-4-6-8 0-14z" fill="${accent}" opacity=".85"/></pattern>`,
  };
  return `<svg viewBox="0 0 300 360" role="img" aria-hidden="true" preserveAspectRatio="xMidYMid slice"><defs>${defs[pattern] ?? defs.stripes}<linearGradient id="g-${id}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".18"/><stop offset=".5" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient></defs><rect width="300" height="360" fill="url(#${p})"/><rect y="300" width="300" height="60" fill="${accent}"/><rect y="306" width="300" height="4" fill="${base}" opacity=".6"/><rect width="300" height="360" fill="url(#g-${id})"/></svg>`;
}
