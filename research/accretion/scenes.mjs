/** The eight configurations agreed on 24 December 2026 (docs/DISK_PROFILE.md). Angles from the axis; azimuth 0.55. */
export const CONFIGURATIONS = [
  { id: '1-face-3', name: 'De face, 23 r_s', polar: 82, distance: 23, inner: 3 },
  { id: '2-face-6', name: 'De face, 23 r_s', polar: 82, distance: 23, inner: 6 },
  { id: '3-pres-3', name: 'Rapprochée, 8 r_s', polar: 82, distance: 8, inner: 3 },
  { id: '4-haut-3', name: 'En hauteur, 30 r_s', polar: 24, distance: 30, inner: 3 },
  { id: '5-haut-6', name: 'En hauteur, 30 r_s', polar: 24, distance: 30, inner: 6 },
  { id: '6-tranche-3', name: 'Presque par la tranche, 34 r_s', polar: 87.5, distance: 34, inner: 3 },
  { id: '7-pres-6', name: 'Rapprochée, 8 r_s', polar: 82, distance: 8, inner: 6 },
  { id: '8-tranche-6', name: 'Presque par la tranche, 34 r_s', polar: 87.5, distance: 34, inner: 6 },
];
export const SERIES = { image: { name: 'Image d’AETHER', doppler: true, redshift: true }, thermal: { name: 'Doppler et décalage coupés', doppler: false, redshift: false } };
