import type { Control, Phenomenon, PhenomenonId, Statement } from './types';

const phenomena: Record<PhenomenonId, Phenomenon> = {
  shadow: {
    title: 'Horizon et ombre',
    lead: 'La région noire n’est pas l’horizon lui-même : c’est son ombre, agrandie par la gravité.',
    statements: [
      {
        evidence: 'calculated',
        text: 'L’horizon des événements est la surface de rayon r_s = 2GM/c². Rien de ce qui la franchit ne peut en ressortir, pas même la lumière.',
        sources: ['schwarzschild1916'],
      },
      {
        evidence: 'calculated',
        text: 'Tout rayon lumineux visant à moins de 2,6 r_s du centre est capturé. Vue de loin, l’ombre est donc 2,6 fois plus large que l’horizon.',
        sources: ['synge1966', 'luminet1979'],
      },
      {
        evidence: 'observed',
        text: 'L’Event Horizon Telescope a mesuré un anneau de 42 ± 3 microsecondes d’arc autour de M87*, et de 51,8 ± 2,3 autour de Sagittarius A*.',
        sources: ['eht2019', 'eht2022'],
      },
    ],
  },
  ring: {
    title: 'Anneau de photons',
    lead: 'Le mince fil lumineux qui borde l’ombre est fait de lumière qui a tourné autour du trou noir avant de nous parvenir.',
    statements: [
      {
        evidence: 'calculated',
        text: 'À 1,5 r_s, la lumière peut suivre une orbite circulaire. Cette orbite est instable : le moindre écart la fait tomber ou s’échapper.',
        sources: ['bardeen1972'],
      },
      {
        evidence: 'calculated',
        text: 'L’anneau est une superposition d’images du disque de plus en plus fines, une par demi-tour supplémentaire.',
        sources: ['luminet1979', 'nasa2019'],
      },
    ],
  },
  lensing: {
    title: 'Lentille gravitationnelle',
    lead: 'L’arche au-dessus de l’ombre est la face arrière du disque : sa lumière passe par-dessus le trou noir et se courbe vers nous.',
    statements: [
      {
        evidence: 'calculated',
        text: 'Un rayon passant à la distance b, loin du trou noir, est dévié d’un angle proche de 2 r_s / b. Plus près, l’angle augmente sans limite.',
        sources: ['luminet1979', 'james2015'],
      },
      {
        evidence: 'observed',
        text: 'La déviation de la lumière par une masse a été mesurée pour la première fois sur des étoiles proches du Soleil, pendant l’éclipse du 29 mai 1919.',
        sources: ['dyson1920'],
      },
      {
        evidence: 'approximation',
        text: 'Ici, chaque pixel suit un rayon intégré pas à pas dans l’espace-temps d’un trou noir sans rotation. Désactivez la lentille dans Expérimenter pour comparer.',
        sources: [],
      },
    ],
  },
  disk: {
    title: 'Disque d’accrétion',
    lead: 'Le gaz qui spirale vers le trou noir s’échauffe par frottement et rayonne avant de disparaître.',
    statements: [
      {
        evidence: 'hypothesis',
        text: 'Le modèle du disque mince suppose une turbulence qui évacue le moment cinétique du gaz. La température culmine à 1,36 fois le rayon interne, puis décroît vers l’extérieur.',
        sources: ['shakura1973'],
      },
      {
        evidence: 'calculated',
        text: 'La vraie température dépend de la masse et du débit de matière. Elle place souvent le maximum du rayonnement dans l’ultraviolet ou les rayons X, invisibles à l’œil.',
        sources: ['shakura1973'],
      },
      {
        evidence: 'artistic',
        text: 'Les filaments du gaz et la teinte orangée sont des choix visuels. Le mouvement suit la vitesse orbitale réelle à chaque rayon.',
        sources: [],
      },
    ],
  },
  doppler: {
    title: 'Effet Doppler relativiste',
    lead: 'Un côté du disque est nettement plus brillant : c’est celui où le gaz vient vers nous.',
    statements: [
      {
        evidence: 'calculated',
        text: 'À 3 r_s, le gaz tourne à la moitié de la vitesse de la lumière pour un observateur immobile sur place. Sa lumière est concentrée vers l’avant et décalée vers le bleu.',
        sources: ['bardeen1972', 'luminet1979'],
      },
      {
        evidence: 'calculated',
        text: 'L’intensité totale reçue varie comme la puissance quatrième du rapport des fréquences : un faible décalage suffit à créer un fort contraste.',
        sources: ['luminet1979'],
      },
      {
        evidence: 'artistic',
        text: 'L’équipe du film Interstellar a volontairement écarté cette asymétrie, jugée déroutante pour le public. Elle est conservée ici.',
        sources: ['james2015'],
      },
    ],
  },
  isco: {
    title: 'Dernière orbite stable',
    lead: 'En deçà d’un certain rayon, aucune orbite ne tient : la matière plonge.',
    statements: [
      {
        evidence: 'calculated',
        text: 'Pour un trou noir sans rotation, la dernière orbite circulaire stable se trouve à 3 r_s. Le bord interne du disque y est placé par défaut.',
        sources: ['bardeen1972'],
      },
      {
        evidence: 'calculated',
        text: 'En descendant jusque-là, la matière libère 5,7 % de son énergie de masse. Avec une rotation maximale, ce serait 42 %.',
        sources: ['bardeen1972'],
      },
      {
        evidence: 'hypothesis',
        text: 'À faible débit, le disque mince s’interromprait plus loin et laisserait place à un gaz chaud et ténu. Le réglage du rayon interne permet d’en voir l’effet.',
        sources: [],
      },
    ],
  },
  time: {
    title: 'Ralentissement du temps',
    lead: 'Plus une horloge est proche de l’horizon, plus elle retarde sur une horloge lointaine.',
    statements: [
      {
        evidence: 'calculated',
        text: 'Une horloge immobile au rayon r bat √(1 − r_s/r) fois moins vite qu’une horloge lointaine. La lumière qui s’éloigne est rougie dans le même rapport.',
        sources: ['schwarzschild1916'],
      },
      {
        evidence: 'observed',
        text: 'Ce rougissement a été détecté dans la lumière de l’étoile S2 lors de son passage près de Sagittarius A*, en 2018.',
        sources: ['gravity2018'],
      },
    ],
  },
};

const c = (label: string, hint?: string): Control => (hint ? { label, hint } : { label });

const modelNotes: Record<'exact' | 'approximated' | 'artistic' | 'missing', { title: string; items: Statement[] }> = {
  exact: {
    title: 'Calculé dans le modèle',
    items: [
      {
        evidence: 'calculated',
        text: 'Trajectoires de la lumière : géodésiques nulles de la métrique de Schwarzschild, vérifiées contre la solution exacte à mieux que 0,3° près dans les tests automatisés.',
        sources: ['schwarzschild1916'],
      },
      {
        evidence: 'calculated',
        text: 'Décalages gravitationnel et Doppler d’un gaz en orbite circulaire, vus par un observateur immobile.',
        sources: ['bardeen1972', 'luminet1979'],
      },
      {
        evidence: 'observed',
        text: 'Positions, éclats et couleurs de 41 487 étoiles, jusqu’à la magnitude 8.',
        sources: ['hyg', 'ballesteros2012'],
      },
    ],
  },
  approximated: {
    title: 'Approché',
    items: [
      {
        evidence: 'approximation',
        text: 'Loin du trou noir, au-delà du disque, la déviation utilise la formule du champ faible.',
        sources: [],
      },
      {
        evidence: 'approximation',
        text: 'Le disque est une couche gaussienne d’épaisseur constante en proportion du rayon. Son opacité est réglable, sans calcul de transfert radiatif.',
        sources: [],
      },
      {
        evidence: 'approximation',
        text: 'Le retard de la lumière est ignoré : tout le disque est montré au même instant.',
        sources: [],
      },
      {
        evidence: 'approximation',
        text: 'Les étoiles sont traitées comme de petites taches, que la lentille étire. Une vraie étoile resterait ponctuelle et changerait d’éclat. Leur contraste est comprimé pour l’écran.',
        sources: [],
      },
    ],
  },
  artistic: {
    title: 'Artistique',
    items: [
      { evidence: 'artistic', text: 'Texture du gaz, teinte et luminosité du disque, halo lumineux, grain de l’image.', sources: [] },
      {
        evidence: 'artistic',
        text: 'Nuages et poussières de la Voie lactée : la bande suit le vrai plan galactique, ses détails sont inventés.',
        sources: [],
      },
      {
        evidence: 'artistic',
        text: 'Le ciel est celui de la Terre, placé derrière un trou noir imaginaire. Les masses proposées sont réelles, l’image ne reconstitue aucun de ces objets.',
        sources: [],
      },
    ],
  },
  missing: {
    title: 'Absent de cette version',
    items: [
      {
        evidence: 'approximation',
        text: 'La rotation du trou noir (métrique de Kerr), qui décalerait l’ombre et rapprocherait le disque.',
        sources: ['james2015'],
      },
      {
        evidence: 'approximation',
        text: 'Les champs magnétiques, les jets et la matière en chute libre sous la dernière orbite stable.',
        sources: [],
      },
      {
        evidence: 'approximation',
        text: 'Le mouvement propre de la caméra : elle est immobile à chaque instant, sans aberration ni effet Doppler dû à son déplacement.',
        sources: [],
      },
    ],
  },
};

export const fr = {
  tabs: { observe: 'Observer', experiment: 'Expérimenter', model: 'Modèle' },
  intro:
    'Un trou noir sans rotation et son disque de gaz, tels que la relativité générale les ferait apparaître.',
  frame: 'Se placer au meilleur point de vue',
  sourcesLabel: 'Sources',
  phenomena,
  live: {
    shadowNow: 'Diamètre apparent de l’ombre, d’ici',
    horizon: 'Diamètre de l’horizon',
    photonRadius: 'Rayon de l’orbite des photons',
    deflection: 'Déviation à b = 10 r_s',
    deflectionNote: '≈ {v}, champ faible',
    peakTemperature: 'Température maximale réelle',
    peakBand: 'Maximum du rayonnement',
    innerSpeed: 'Vitesse du gaz au bord interne',
    iscoRadius: 'Rayon de la dernière orbite stable',
    iscoPeriod: 'Durée d’une orbite, vue de loin',
    clock: 'Votre horloge, face à une horloge lointaine',
    clockIsco: 'Horloge immobile à 3 r_s',
  },
  bands: { xray: 'Rayons X', ultraviolet: 'Ultraviolet', visible: 'Visible', infrared: 'Infrarouge' },
  experiment: {
    physical: 'Paramètres physiques',
    physicalNote: 'Ils entrent dans les équations du modèle.',
    effects: 'Effets relativistes',
    effectsNote: 'Désactivez-les un à un pour voir ce que chacun change. Seul l’ensemble correspond à la nature.',
    overlays: 'Repères',
    visual: 'Réglages visuels',
    visualNote: 'Aucune valeur physique : ils changent l’image, pas le modèle.',
    computed: 'Valeurs calculées',
    computedNote: 'Déduites de la masse, du débit et du rayon interne.',
    reset: 'Rétablir les valeurs initiales',
    massNote:
      'L’image ne change pas avec la masse : dans ce modèle, un trou noir dix fois plus massif est le même, dix fois plus grand. Seules les valeurs calculées changent.',
    thinDiskWarning:
      'Hors du domaine usuel du disque mince (1 à 30 % de la limite d’Eddington) : la température est indicative.',
    sgrNote: 'Le vrai Sagittarius A* accrète bien moins que cela, et n’a pas de disque mince.',
    controls: {
      mass: c('Masse', 'Masses solaires'),
      eddington: c('Luminosité', 'Fraction de la limite d’Eddington'),
      innerRadius: c('Rayon interne du disque', 'Au plus près : la dernière orbite stable'),
      outerRadius: c('Rayon externe du disque'),
      lensing: c('Courbure de la lumière', 'Sans elle, les rayons vont tout droit'),
      doppler: c('Effet Doppler', 'Mouvement du gaz'),
      redshift: c('Décalage gravitationnel', 'Énergie perdue pour s’éloigner du trou noir'),
      labels: c('Annotations'),
      guides: c('Orbites de référence', '3 r_s en trait plein, 1,5 r_s en pointillé'),
      grid: c('Grille céleste', 'Tous les 15°, pour voir le ciel se déformer'),
      temperature: c('Teinte du disque', 'Couleur d’un corps noir à cette température'),
      timeRate: c('Vitesse du temps'),
      contrast: c('Contraste du gaz'),
      opacity: c('Opacité du disque'),
      exposure: c('Exposition'),
      bloom: c('Halo lumineux'),
      stars: c('Éclat du ciel'),
    },
    rs: 'Rayon de Schwarzschild',
    speedup: 'Accélération du temps',
    period: 'Orbite au bord interne',
    temperature: 'Température maximale du disque',
    band: 'Maximum du rayonnement',
    tide: 'Étirement de marée à l’horizon, sur 2 m',
    hawking: 'Température de Hawking',
    paused: 'Temps suspendu',
    presets: 'Masses réelles',
  },
  model: {
    lead: 'Ce que montre cette scène, et jusqu’où lui faire confiance.',
    notes: modelNotes,
    references: 'Références',
  },
  telemetry: {
    distance: 'Distance',
    inclination: 'Inclinaison',
    shadow: 'Ombre',
    clock: 'Horloge locale',
  },
  annotations: {
    shadow: 'Ombre',
    ring: 'Anneau de photons',
    lensing: 'Face arrière du disque, image déviée',
    approaching: 'Le gaz s’approche',
    receding: 'Le gaz s’éloigne',
    isco: 'Dernière orbite stable, 3 r_s',
  },
  dock: { pause: 'Suspendre le temps', resume: 'Relancer le temps', labels: 'Annotations' },
};

export type SingularityCopy = typeof fr;
