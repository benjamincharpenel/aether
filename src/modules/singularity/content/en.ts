import type { SingularityCopy } from './fr';

export const en: SingularityCopy = {
  tabs: { observe: 'Observe', experiment: 'Experiment', model: 'Model' },
  intro: 'A non-rotating black hole and its disk of gas, as general relativity would make them appear.',
  frame: 'Go to the best viewpoint',
  sourcesLabel: 'Sources',
  phenomena: {
    shadow: {
      title: 'Horizon and shadow',
      lead: 'The black region is not the horizon itself: it is its shadow, enlarged by gravity.',
      statements: [
        {
          evidence: 'calculated',
          text: 'The event horizon is the surface of radius r_s = 2GM/c². Nothing that crosses it can come back out, not even light.',
          sources: ['schwarzschild1916'],
        },
        {
          evidence: 'calculated',
          text: 'Any light ray aimed closer than 2.6 r_s to the centre is captured. From far away, the shadow is therefore 2.6 times wider than the horizon.',
          sources: ['synge1966', 'luminet1979'],
        },
        {
          evidence: 'observed',
          text: 'The Event Horizon Telescope measured a ring of 42 ± 3 microarcseconds around M87*, and 51.8 ± 2.3 around Sagittarius A*.',
          sources: ['eht2019', 'eht2022'],
        },
      ],
    },
    ring: {
      title: 'Photon ring',
      lead: 'The thin bright line around the shadow is light that circled the black hole before reaching us.',
      statements: [
        {
          evidence: 'calculated',
          text: 'At 1.5 r_s, light can follow a circular orbit. That orbit is unstable: the slightest offset makes it fall in or escape.',
          sources: ['bardeen1972'],
        },
        {
          evidence: 'calculated',
          text: 'The ring is a stack of ever thinner images of the disk, one for each additional half turn.',
          sources: ['luminet1979', 'nasa2019'],
        },
      ],
    },
    lensing: {
      title: 'Gravitational lensing',
      lead: 'The arch above the shadow is the far side of the disk: its light passes over the black hole and bends towards us.',
      statements: [
        {
          evidence: 'calculated',
          text: 'A ray passing at a distance b, far from the black hole, is bent by an angle close to 2 r_s / b. Closer in, the angle grows without limit.',
          sources: ['luminet1979', 'james2015'],
        },
        {
          evidence: 'observed',
          text: 'The bending of light by a mass was first measured on stars seen near the Sun, during the eclipse of 29 May 1919.',
          sources: ['dyson1920'],
        },
        {
          evidence: 'approximation',
          text: 'Here, each pixel follows a ray integrated step by step in the spacetime of a non-rotating black hole. Turn lensing off under Experiment to compare.',
          sources: [],
        },
      ],
    },
    disk: {
      title: 'Accretion disk',
      lead: 'Gas spiralling towards the black hole heats up through friction and shines before it disappears.',
      statements: [
        {
          evidence: 'hypothesis',
          text: 'The thin-disk model assumes turbulence that carries away the angular momentum of the gas. Temperature peaks at 1.36 times the inner radius, then falls outwards.',
          sources: ['shakura1973'],
        },
        {
          evidence: 'calculated',
          text: 'The real temperature depends on the mass and on the inflow of matter. It often puts the peak of the emission in the ultraviolet or X-rays, invisible to the eye.',
          sources: ['shakura1973'],
        },
        {
          evidence: 'artistic',
          text: 'The gas filaments and the orange hue are visual choices. The motion follows the real orbital speed at each radius.',
          sources: [],
        },
      ],
    },
    doppler: {
      title: 'Relativistic Doppler effect',
      lead: 'One side of the disk is clearly brighter: the one where the gas is coming towards us.',
      statements: [
        {
          evidence: 'calculated',
          text: 'At 3 r_s, the gas orbits at half the speed of light for a local observer at rest. Its light is concentrated forwards and shifted to the blue.',
          sources: ['bardeen1972', 'luminet1979'],
        },
        {
          evidence: 'calculated',
          text: 'The total intensity received varies as the fourth power of the frequency ratio: a small shift is enough to create a strong contrast.',
          sources: ['luminet1979'],
        },
        {
          evidence: 'artistic',
          text: 'The team behind the film Interstellar deliberately left this asymmetry out, as it would confuse audiences. It is kept here.',
          sources: ['james2015'],
        },
      ],
    },
    isco: {
      title: 'Last stable orbit',
      lead: 'Below a certain radius, no orbit holds: matter plunges in.',
      statements: [
        {
          evidence: 'calculated',
          text: 'For a non-rotating black hole, the innermost stable circular orbit lies at 3 r_s. The inner edge of the disk sits there by default.',
          sources: ['bardeen1972'],
        },
        {
          evidence: 'calculated',
          text: 'On its way down to that point, matter releases 5.7% of its rest-mass energy. With maximal rotation, it would be 42%.',
          sources: ['bardeen1972'],
        },
        {
          evidence: 'hypothesis',
          text: 'At low inflow, the thin disk is thought to stop farther out and give way to hot, tenuous gas. The inner radius control shows the effect.',
          sources: [],
        },
      ],
    },
    time: {
      title: 'Slowing of time',
      lead: 'The closer a clock is to the horizon, the more it falls behind a distant one.',
      statements: [
        {
          evidence: 'calculated',
          text: 'A clock at rest at radius r ticks √(1 − r_s/r) times as fast as a distant one. Light climbing outwards is reddened by the same ratio.',
          sources: ['schwarzschild1916'],
        },
        {
          evidence: 'observed',
          text: 'This reddening was detected in the light of the star S2 as it passed near Sagittarius A* in 2018.',
          sources: ['gravity2018'],
        },
      ],
    },
  },
  live: {
    shadowNow: 'Apparent diameter of the shadow, from here',
    horizon: 'Diameter of the horizon',
    photonRadius: 'Radius of the photon orbit',
    deflection: 'Bending at b = 10 r_s',
    deflectionNote: '≈ {v}, weak field',
    peakTemperature: 'Real peak temperature',
    peakBand: 'Peak of the emission',
    innerSpeed: 'Gas speed at the inner edge',
    iscoRadius: 'Radius of the last stable orbit',
    iscoPeriod: 'Duration of one orbit, seen from afar',
    clock: 'Your clock, against a distant one',
    clockIsco: 'Clock at rest at 3 r_s',
  },
  bands: { xray: 'X-rays', ultraviolet: 'Ultraviolet', visible: 'Visible', infrared: 'Infrared' },
  experiment: {
    physical: 'Physical parameters',
    physicalNote: 'They enter the equations of the model.',
    effects: 'Relativistic effects',
    effectsNote: 'Turn them off one by one to see what each does. Only all of them together match nature.',
    overlays: 'Guides',
    visual: 'Visual settings',
    visualNote: 'No physical value: they change the image, not the model.',
    computed: 'Computed values',
    computedNote: 'Derived from the mass, the inflow and the inner radius.',
    reset: 'Restore initial values',
    massNote:
      'The image does not change with mass: in this model, a black hole ten times more massive is the same one, ten times larger. Only the computed values change.',
    thinDiskWarning:
      'Outside the usual range of the thin disk (1 to 30% of the Eddington limit): the temperature is indicative.',
    sgrNote: 'The real Sagittarius A* accretes far less than this, and has no thin disk.',
    controls: {
      mass: { label: 'Mass', hint: 'Solar masses' },
      eddington: { label: 'Luminosity', hint: 'Fraction of the Eddington limit' },
      innerRadius: { label: 'Inner radius of the disk', hint: 'At the closest: the last stable orbit' },
      outerRadius: { label: 'Outer radius of the disk' },
      lensing: { label: 'Bending of light', hint: 'Without it, rays travel straight' },
      doppler: { label: 'Doppler effect', hint: 'Motion of the gas' },
      redshift: { label: 'Gravitational redshift', hint: 'Energy lost climbing away from the hole' },
      labels: { label: 'Annotations' },
      guides: { label: 'Reference orbits', hint: '3 r_s solid, 1.5 r_s dashed' },
      grid: { label: 'Celestial grid', hint: 'Every 15°, to watch the sky distort' },
      temperature: { label: 'Disk hue', hint: 'Colour of a blackbody at this temperature' },
      timeRate: { label: 'Speed of time' },
      contrast: { label: 'Gas contrast' },
      opacity: { label: 'Disk opacity' },
      exposure: { label: 'Exposure' },
      bloom: { label: 'Glow' },
      stars: { label: 'Sky brightness' },
    },
    rs: 'Schwarzschild radius',
    speedup: 'Time acceleration',
    period: 'Orbit at the inner edge',
    temperature: 'Peak temperature of the disk',
    band: 'Peak of the emission',
    tide: 'Tidal stretch at the horizon, over 2 m',
    hawking: 'Hawking temperature',
    paused: 'Time paused',
    presets: 'Real masses',
  },
  model: {
    lead: 'What this scene shows, and how far to trust it.',
    notes: {
      exact: {
        title: 'Computed in the model',
        items: [
          {
            evidence: 'calculated',
            text: 'Light paths: null geodesics of the Schwarzschild metric, checked against the exact solution to better than 0.3° in the automated tests.',
            sources: ['schwarzschild1916'],
          },
          {
            evidence: 'calculated',
            text: 'Gravitational and Doppler shifts of gas on circular orbits, as seen by an observer at rest.',
            sources: ['bardeen1972', 'luminet1979'],
          },
          {
            evidence: 'observed',
            text: 'Positions, brightness and colours of 41,487 stars, down to magnitude 8.',
            sources: ['hyg', 'ballesteros2012'],
          },
        ],
      },
      approximated: {
        title: 'Approximated',
        items: [
          {
            evidence: 'approximation',
            text: 'Far from the black hole, beyond the disk, bending uses the weak-field formula.',
            sources: [],
          },
          {
            evidence: 'approximation',
            text: 'The disk is a Gaussian layer whose thickness is a constant fraction of the radius. Its opacity is adjustable, with no radiative transfer.',
            sources: [],
          },
          {
            evidence: 'approximation',
            text: 'Light travel time is ignored: the whole disk is shown at the same instant.',
            sources: [],
          },
          {
            evidence: 'approximation',
            text: 'Stars are treated as small spots, which the lens stretches. A real star would remain a point and change in brightness. Their contrast is compressed for the screen.',
            sources: [],
          },
        ],
      },
      artistic: {
        title: 'Artistic',
        items: [
          { evidence: 'artistic', text: 'Texture of the gas, hue and brightness of the disk, glow, image grain.', sources: [] },
          {
            evidence: 'artistic',
            text: 'Clouds and dust of the Milky Way: the band follows the real galactic plane, its details are invented.',
            sources: [],
          },
          {
            evidence: 'artistic',
            text: 'The sky is the one seen from Earth, placed behind an imaginary black hole. The proposed masses are real, but the image does not reconstruct any of these objects.',
            sources: [],
          },
        ],
      },
      missing: {
        title: 'Not in this version',
        items: [
          {
            evidence: 'approximation',
            text: 'The rotation of the black hole (Kerr metric), which would offset the shadow and bring the disk closer.',
            sources: ['james2015'],
          },
          {
            evidence: 'approximation',
            text: 'Magnetic fields, jets, and matter falling freely below the last stable orbit.',
            sources: [],
          },
          {
            evidence: 'approximation',
            text: 'The motion of the camera: it is at rest at every instant, with no aberration or Doppler effect from its own movement.',
            sources: [],
          },
        ],
      },
    },
    references: 'References',
  },
  telemetry: { distance: 'Distance', inclination: 'Inclination', shadow: 'Shadow', clock: 'Local clock' },
  annotations: {
    shadow: 'Shadow',
    ring: 'Photon ring',
    lensing: 'Far side of the disk, bent image',
    approaching: 'Gas approaching',
    receding: 'Gas receding',
    isco: 'Last stable orbit, 3 r_s',
  },
  dock: { pause: 'Pause time', resume: 'Resume time', labels: 'Annotations' },
};
