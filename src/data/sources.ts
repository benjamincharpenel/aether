/**
 * Every reference cited by the application.
 *
 * `access` says how far a reference was checked during development:
 *   'excerpt'  its existence, identifier and the figures used were confirmed through search-engine
 *              extracts; the document itself could not be opened (network restrictions)
 *   'opened'   the document was opened and read for the figures used
 * It defaults to 'excerpt'. The interface shows it: never raise it without opening the document.
 */
export interface Source {
  access?: 'opened' | 'excerpt';
  authors: string;
  year?: number;
  title: string;
  venue: string;
  url: string;
}

const doi = (id: string): string => `https://doi.org/${id}`;

const LIST = {
  schwarzschild1916: {
    authors: 'K. Schwarzschild',
    year: 1916,
    title: 'On the gravitational field of a mass point according to Einstein’s theory (English translation)',
    venue: 'Sitzungsber. Preuss. Akad. Wiss., 189',
    url: 'https://arxiv.org/abs/physics/9905030',
  },
  dyson1920: {
    authors: 'F. W. Dyson, A. S. Eddington, C. Davidson',
    year: 1920,
    title: 'A determination of the deflection of light by the Sun’s gravitational field',
    venue: 'Phil. Trans. R. Soc. A 220, 291',
    url: doi('10.1098/rsta.1920.0009'),
  },
  synge1966: {
    authors: 'J. L. Synge',
    year: 1966,
    title: 'The escape of photons from gravitationally intense stars',
    venue: 'MNRAS 131, 463',
    url: doi('10.1093/mnras/131.3.463'),
  },
  bardeen1972: {
    authors: 'J. M. Bardeen, W. H. Press, S. A. Teukolsky',
    year: 1972,
    title: 'Rotating black holes: locally nonrotating frames, energy extraction, and scalar synchrotron radiation',
    venue: 'ApJ 178, 347',
    url: doi('10.1086/151796'),
  },
  shakura1973: {
    authors: 'N. I. Shakura, R. A. Sunyaev',
    year: 1973,
    title: 'Black holes in binary systems. Observational appearance',
    venue: 'A&A 24, 337',
    url: 'https://ui.adsabs.harvard.edu/abs/1973A%26A....24..337S/abstract',
  },
  hawking1975: {
    authors: 'S. W. Hawking',
    year: 1975,
    title: 'Particle creation by black holes',
    venue: 'Commun. Math. Phys. 43, 199',
    url: doi('10.1007/BF02345020'),
  },
  luminet1979: {
    authors: 'J.-P. Luminet',
    year: 1979,
    title: 'Image of a spherical black hole with thin accretion disk',
    venue: 'A&A 75, 228',
    url: 'https://ui.adsabs.harvard.edu/abs/1979A%26A....75..228L/abstract',
  },
  ballesteros2012: {
    authors: 'F. J. Ballesteros',
    year: 2012,
    title: 'New insights into black bodies',
    venue: 'EPL 97, 34008',
    url: doi('10.1209/0295-5075/97/34008'),
  },
  wyman2013: {
    authors: 'C. Wyman, P.-P. Sloan, P. Shirley',
    year: 2013,
    title: 'Simple analytic approximations to the CIE XYZ color matching functions',
    venue: 'JCGT 2(2)',
    url: 'https://research.nvidia.com/publication/2013-07_simple-analytic-approximations-cie-xyz-color-matching-functions',
  },
  james2015: {
    authors: 'O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne',
    year: 2015,
    title: 'Gravitational lensing by spinning black holes in astrophysics, and in the movie Interstellar',
    venue: 'Class. Quantum Grav. 32, 065001',
    url: doi('10.1088/0264-9381/32/6/065001'),
  },
  prsa2016: {
    authors: 'A. Prša et al.',
    year: 2016,
    title: 'Nominal values for selected solar and planetary quantities: IAU 2015 Resolution B3',
    venue: 'AJ 152, 41',
    url: 'https://arxiv.org/abs/1605.09788',
  },
  gravity2018: {
    authors: 'GRAVITY Collaboration',
    year: 2018,
    title: 'Detection of the gravitational redshift in the orbit of the star S2 near the Galactic centre massive black hole',
    venue: 'A&A 615, L15',
    url: doi('10.1051/0004-6361/201833718'),
  },
  eht2019: {
    authors: 'Event Horizon Telescope Collaboration',
    year: 2019,
    title: 'First M87 Event Horizon Telescope results. I. The shadow of the supermassive black hole',
    venue: 'ApJL 875, L1',
    url: doi('10.3847/2041-8213/ab0ec7'),
  },
  nasa2019: {
    authors: 'NASA Goddard Space Flight Center, J. Schnittman',
    year: 2019,
    title: 'Black hole accretion disk visualization',
    venue: 'NASA SVS 13326',
    url: 'https://svs.gsfc.nasa.gov/13326/',
  },
  millerjones2021: {
    authors: 'J. C. A. Miller-Jones et al.',
    year: 2021,
    title: 'Cygnus X-1 contains a 21-solar mass black hole. Implications for massive star winds',
    venue: 'Science 371, 1046',
    url: doi('10.1126/science.abb3363'),
  },
  gravity2022: {
    authors: 'GRAVITY Collaboration',
    year: 2022,
    title: 'Mass distribution in the Galactic Center based on interferometric astrometry of multiple stellar orbits',
    venue: 'A&A 657, L12',
    url: doi('10.1051/0004-6361/202142465'),
  },
  eht2022: {
    authors: 'Event Horizon Telescope Collaboration',
    year: 2022,
    title: 'First Sagittarius A* Event Horizon Telescope results. I. The shadow of the supermassive black hole in the center of the Milky Way',
    venue: 'ApJL 930, L12',
    url: doi('10.3847/2041-8213/ac6674'),
  },
  bipm2019: {
    authors: 'BIPM',
    year: 2019,
    title: 'The International System of Units (SI Brochure), 9th edition',
    venue: 'Bureau international des poids et mesures',
    url: doi('10.59161/AUEZ1291'),
  },
  codata2018: {
    authors: 'CODATA, NIST',
    year: 2018,
    title: 'Fundamental physical constants, complete listing (2018 adjustment)',
    venue: 'National Institute of Standards and Technology',
    url: 'https://www.physics.nist.gov/cuu/pdf/all_2018.pdf',
  },
  iauMeasuring: {
    authors: 'International Astronomical Union',
    title: 'Measuring the Universe: the IAU and astronomical units',
    venue: 'IAU',
    url: 'https://iauarchive.eso.org/public/themes/measuring/',
  },
  mamajek2015: {
    authors: 'E. E. Mamajek et al.',
    year: 2015,
    title: 'IAU 2015 Resolution B2 on recommended zero points for the bolometric magnitude scales',
    venue: 'IAU, arXiv 1510.06262',
    url: 'https://arxiv.org/abs/1510.06262',
  },
  nasaMoon: {
    authors: 'NASA, D. R. Williams',
    title: 'Moon fact sheet',
    venue: 'NASA Space Science Data Coordinated Archive',
    url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html',
  },
  nasaNeptune: {
    authors: 'NASA, D. R. Williams',
    title: 'Neptune fact sheet',
    venue: 'NASA Space Science Data Coordinated Archive',
    url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html',
  },
  nasaStation: {
    authors: 'NASA Johnson Space Center',
    title: 'Space Station orbit tutorial',
    venue: 'NASA',
    url: 'https://eol.jsc.nasa.gov/Tools/orbitTutorial.htm',
  },
  nasaSun: {
    authors: 'NASA',
    title: 'Sun: facts',
    venue: 'NASA Science',
    url: 'https://science.nasa.gov/sun/facts',
  },
  nasaProxima: {
    authors: 'NASA',
    title: 'Our nearest celestial neighbor',
    venue: 'NASA Science',
    url: 'https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system',
  },
  nasaAnatomy: {
    authors: 'NASA',
    title: 'Black hole anatomy',
    venue: 'NASA Science',
    url: 'https://science.nasa.gov/universe/black-holes/anatomy',
  },
  esaGalaxy: {
    authors: 'ESA',
    title: 'Guide to our Galaxy',
    venue: 'ESA, Gaia',
    url: 'https://www.esa.int/Science_Exploration/Space_Science/Gaia/Guide_to_our_galaxy',
  },
  fixsen2009: {
    authors: 'D. J. Fixsen',
    year: 2009,
    title: 'The temperature of the cosmic microwave background',
    venue: 'ApJ 707, 916',
    url: doi('10.1088/0004-637X/707/2/916'),
  },
  gralla2019: {
    authors: 'S. E. Gralla, D. E. Holz, R. M. Wald',
    year: 2019,
    title: 'Black hole shadows, photon rings, and lensing rings',
    venue: 'Phys. Rev. D 100, 024018',
    url: doi('10.1103/PhysRevD.100.024018'),
  },
  ashby2003: {
    authors: 'N. Ashby',
    year: 2003,
    title: 'Relativity in the Global Positioning System',
    venue: 'Living Rev. Relativ. 6, 1',
    url: doi('10.12942/lrr-2003-1'),
  },
  narayan1994: {
    authors: 'R. Narayan, I. Yi',
    year: 1994,
    title: 'Advection-dominated accretion: a self-similar solution',
    venue: 'ApJ 428, L13',
    url: doi('10.1086/187381'),
  },
  beloborodov2002: {
    authors: 'A. M. Beloborodov',
    year: 2002,
    title: 'Gravitational bending of light near compact objects',
    venue: 'ApJ 566, L85',
    url: doi('10.1086/339511'),
  },
  hyg: {
    authors: 'D. Nash (astronexus)',
    title: 'HYG Database v4.1: Hipparcos, Yale Bright Star and Gliese catalogues',
    venue: 'CC BY-SA 4.0',
    url: 'https://codeberg.org/astronexus/hyg',
  },
} as const satisfies Record<string, Source>;

export type SourceId = keyof typeof LIST;
export const SOURCES: Readonly<Record<SourceId, Source>> = LIST;
export type Evidence = 'observed' | 'calculated' | 'hypothesis' | 'artistic' | 'approximation';
