// Snap offsets are relative to the first card. The last one stops at the rail's end.
export function nearestService(offsets: number[], limit: number, left: number) {
  let distance = Infinity;
  let nearest = 0;
  offsets.forEach((offset, index) => {
    const remaining = Math.abs(Math.min(offset - offsets[0], limit) - left);
    if (remaining < distance) {
      nearest = index;
      distance = remaining;
    }
  });
  return { nearest, distance };
}
