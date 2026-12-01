// Approximate campus centres and prototype search radii, in metres.
export const campuses = [
  { id: 'ust', label: 'UST', name: 'University of Santo Tomas', lat: 14.6103, lon: 120.9895, radius: 650, listed: true },
  { id: 'feu', label: 'FEU', name: 'Far Eastern University', lat: 14.6040, lon: 120.9865, radius: 340 },
  { id: 'ue', label: 'UE', name: 'University of the East', lat: 14.6024, lon: 120.9896, radius: 330 },
  { id: 'other', label: 'Other area', name: 'Other university or area' }
];

export const campusFor = id => campuses.find(c => c.id === id) || campuses[0];

export function nearbyCampus({latitude, longitude}) {
  let closest = 'other', best = Infinity;
  for (const campus of campuses.filter(c => c.radius)) {
    const dy = (latitude - campus.lat) * 111320;
    const dx = (longitude - campus.lon) * 111320 * Math.cos(latitude * Math.PI / 180);
    const distance = Math.hypot(dx, dy);
    if (distance <= campus.radius && distance < best) {
      closest = campus.id;
      best = distance;
    }
  }
  return closest;
}
