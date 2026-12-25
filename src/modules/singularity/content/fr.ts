import type { Control, PhenomenonId, Statement } from './types';

/** Where to look on the screen for each phenomenon. */
const where: Record<PhenomenonId, string> = {
  eventHorizon: 'Invisible, caché dans l’ombre. Le cercle en pointillé montre la taille qu’il aurait si la lumière allait tout droit.',
  shadow: 'La grande tache noire au centre. Le cercle en suit le bord calculé.',
  photonSphere: 'Invisible elle aussi. Le cercle en pointillé la situe, entre l’horizon et le bord de l’ombre.',
  photonRing: 'Le fil lumineux très fin, collé au bord de l’ombre. Approchez-vous pour le détacher du disque.',
  gravitationalLensing: 'L’arche au-dessus de l’ombre : c’est l’arrière du disque, relevé par la déviation.',
  accretionDisk: 'Toute la matière lumineuse autour de l’ombre.',
  relativisticDoppler: 'Comparez les deux côtés du disque : celui de gauche vient vers vous.',
  isco: 'Le bord intérieur du disque, souligné en bleu.',
  gravitationalRedshift: 'Sur le bord intérieur du disque, là où la lumière part du plus profond.',
  timeDilation: 'Rien ne le montre dans l’image. Approchez-vous, et regardez l’horloge locale.',
};

/** What one wonders before knowing the word. Shown to beginners under each title. */
const questions: Record<PhenomenonId, string> = {
  eventHorizon: 'Où commence le point de non-retour ?',
  shadow: 'Pourquoi le centre est-il noir ?',
  photonSphere: 'La lumière peut-elle tourner en rond ?',
  photonRing: 'D’où vient ce fin anneau de lumière ?',
  gravitationalLensing: 'Pourquoi voit-on une arche au-dessus ?',
  accretionDisk: 'Qu’est-ce qui brille ainsi ?',
  relativisticDoppler: 'Pourquoi un côté est-il plus clair ?',
  isco: 'Pourquoi le disque s’arrête-t-il net ?',
  gravitationalRedshift: 'La gravité change-t-elle les couleurs ?',
  timeDilation: 'Le temps passe-t-il autrement ici ?',
};

const c = (label: string, hint?: string): Control => (hint ? { label, hint } : { label });

const modelNotes: Record<'exact' | 'approximated' | 'artistic' | 'missing', { title: string; items: Statement[] }> = {
  exact: {
    title: 'Calculé dans le modèle',
    items: [
      { id: 'exact.lightPaths', evidence: 'calculated', sources: ['schwarzschild1916'], basis: ['model:lightPaths'], text: 'Trajectoires de la lumière : géodésiques nulles de la métrique de Schwarzschild, vérifiées contre la solution exacte à mieux que 0,3° près dans les tests automatisés.' },
      { id: 'exact.shifts', evidence: 'calculated', sources: ['bardeen1972', 'luminet1979'], basis: ['model:shifts'], text: 'Décalages gravitationnel et Doppler d’un gaz en orbite circulaire, vus par un observateur immobile.' },
      { id: 'exact.disk', evidence: 'calculated', sources: ['pageThorne1974', 'luminet1979'], basis: ['model:thinDisk'], text: 'Répartition de la lumière dans le disque : solution relativiste d’un disque mince, à couple nul au bord interne.' },
      { id: 'exact.stars', evidence: 'observed', sources: ['hyg', 'ballesteros2012'], basis: ['model:stars'], text: 'Positions et éclats de 41 487 étoiles, jusqu’à la [[magnitude|magnitude]] 8, et couleurs de toutes sauf 112.' },
    ],
  },
  approximated: {
    title: 'Approché',
    items: [
      { id: 'approximated.farField', evidence: 'approximation', sources: [], basis: ['model:farField'], text: 'Loin du trou noir, au-delà du disque, la déviation utilise la formule du champ faible.' },
      { id: 'approximated.layer', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'Le disque est une couche gaussienne d’épaisseur constante en proportion du rayon. Son opacité est réglable, sans calcul de transfert radiatif.' },
      { id: 'approximated.delay', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'Le retard de la lumière est ignoré : tout le disque est montré au même instant.' },
      { id: 'approximated.edge', evidence: 'approximation', sources: ['pageThorne1974'], basis: ['model:thinDisk'], text: 'Un bord interne plus loin que 3 r_s : le modèle y garde un couple nul : aucun frottement ne transmet de rotation à travers le bord. Il ne dit pas ce qui arrête le disque.' },
      { id: 'approximated.stars', evidence: 'approximation', sources: [], basis: ['model:stars'], text: 'Les étoiles sont traitées comme de petites taches, que la lentille étire. Une vraie étoile resterait ponctuelle et changerait d’éclat. Leur contraste est comprimé pour l’écran.' },
    ],
  },
  artistic: {
    title: 'Artistique',
    items: [
      { id: 'artistic.disk', evidence: 'artistic', sources: [], basis: ['model:diskLayer'], text: 'Texture du gaz, teinte et éclat général du disque, halo lumineux, grain de l’image. Le défilement des filaments est une animation, réglée sur la vitesse orbitale du modèle.' },
      { id: 'artistic.brightness', evidence: 'artistic', sources: [], basis: ['model:thinDisk', 'model:diskLayer'], text: 'La répartition de la lumière suit le modèle relativiste, mais son maximum est toujours ramené au même niveau, pour que le disque reste lisible quand vous changez ses réglages. Deux disques peuvent donc paraître aussi lumineux et émettre des puissances très différentes.' },
      { id: 'artistic.milkyWay', evidence: 'artistic', sources: [], basis: ['model:milkyWay'], text: 'Nuages et poussières de la Voie lactée : la bande suit le vrai plan galactique, ses détails sont inventés.' },
      { id: 'artistic.sky', evidence: 'artistic', sources: [], basis: ['model:stars'], text: 'Le ciel est celui de la Terre, placé derrière un trou noir imaginaire. Les masses proposées sont réelles, l’image ne reconstitue aucun de ces objets.' },
    ],
  },
  missing: {
    title: 'Absent de cette version',
    items: [
      { id: 'missing.rotation', evidence: 'approximation', sources: ['james2015'], basis: ['model:lightPaths'], text: 'La rotation du trou noir (métrique de Kerr), qui décalerait l’ombre et rapprocherait le disque.' },
      { id: 'missing.matter', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'Les champs magnétiques, les jets et la matière en chute libre sous la dernière orbite stable.' },
      { id: 'missing.camera', evidence: 'approximation', sources: [], basis: ['model:lightPaths'], text: 'Le mouvement propre de la caméra : elle est immobile à chaque instant, sans aberration ni effet Doppler dû à son déplacement.' },
    ],
  },
};

/** The same four headings in plain words. */
const simple: Statement[] = [
  { id: 'simple.image', evidence: 'calculated', sources: ['schwarzschild1916'], basis: ['model:lightPaths'], text: 'La forme de l’image est calculée : pour chaque point de l’écran, le programme suit un rayon de lumière autour du trou noir, selon les équations d’Einstein.' },
  { id: 'simple.disk', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'Le disque de gaz est simplifié : c’est une fine couche régulière. Les vrais disques sont plus turbulents et plus compliqués.' },
  { id: 'simple.choices', evidence: 'artistic', sources: ['hyg'], basis: ['model:diskLayer', 'model:milkyWay', 'model:stars'], text: 'La couleur orangée, les filaments, le halo et la luminosité d’ensemble sont des choix visuels. La Voie lactée du fond est dessinée, mais ses étoiles brillantes sont à leur vraie place.' },
  { id: 'simple.missing', evidence: 'approximation', sources: [], basis: ['model:lightPaths'], text: 'Il manque des choses : les vrais trous noirs tournent sans doute sur eux-mêmes, et certains lancent des jets de matière.' },
];

/** For experts: how the numbers are obtained and where they stop being reliable. */
const method: { title: string; items: Statement[] } = {
  title: 'Méthode et limites numériques',
  items: [
    { id: 'method.integration', evidence: 'approximation', sources: [], basis: ['model:lightPaths'], text: 'Intégration de Runge-Kutta d’ordre 4, pas de 0,20 r à 0,08 r selon la qualité, 72 à 220 pas au plus. Écart maximal mesuré sur l’angle de sortie : 4,6 × 10⁻³ rad en qualité basse.' },
    { id: 'method.precision', evidence: 'approximation', sources: [], basis: ['model:lightPaths'], text: 'La carte graphique calcule en simple précision, soit environ 7 chiffres significatifs. L’erreur du pas domine.' },
    { id: 'method.values', evidence: 'calculated', sources: ['prsa2016', 'codata2022'], basis: ['model:figures'], text: 'Les valeurs affichées sont calculées à part, en double précision, à partir de GM☉ et non de G × M : leur précision ne dépend pas de celle de G.' },
    { id: 'method.rounding', evidence: 'approximation', sources: [], basis: ['model:figures'], text: 'Les nombres sont arrondis à trois chiffres significatifs, les comparaisons à deux.' },
  ],
};

export const fr = {
  intro:
    'Un trou noir sans rotation et son disque de gaz, calculés avec la relativité générale.',
  whereLabel: 'Où regarder',
  frame: 'Se placer au meilleur point de vue',
  article: 'Lire l’article complet dans l’Atlas',
  where,
  questions,
  live: {
    shadowNow: 'Diamètre apparent de l’ombre, d’ici',
    horizon: 'Diamètre de l’horizon',
    shadowFar: 'Diamètre de l’ombre, vue de très loin',
    photonDiameter: 'Diamètre de la sphère de photons',
    deflection: 'Déviation à 10 r_s, au premier ordre',
    peakTemperature: 'Température maximale, selon le modèle',
    peakBand: 'Maximum du rayonnement',
    peakWavelength: 'Longueur d’onde la plus émise',
    innerSpeed: 'Vitesse du gaz au bord interne',
    iscoDiameter: 'Diamètre de la dernière orbite stable',
    iscoPeriod: 'Durée d’une orbite, vue de loin',
    clock: 'Votre horloge, face à une horloge lointaine',
    clockIsco: 'Horloge immobile à 3 r_s',
    lag: 'Votre retard, pour une année passée au loin',
    shift: 'Fréquence reçue au loin, depuis le bord du disque',
  },
  radii: {
    horizon: 'Horizon, 1 r_s',
    photonSphere: 'Sphère de photons, 1,5 r_s',
    shadow: 'Ombre vue de loin, 2,6 r_s',
    isco: 'Dernière orbite stable, 3 r_s',
    caption: 'Rayons à l’échelle. En pointillé, ce que l’on ne voit pas. L’ombre n’est pas un lieu : c’est la taille de la tache noire pour l’œil.',
  },
  bands: { xray: 'Rayons X', ultraviolet: 'Ultraviolet', visible: 'Visible', infrared: 'Infrarouge' },
  experiment: {
    physical: 'Paramètres physiques',
    physicalNote: 'Ils entrent dans les équations du modèle.',
    effects: 'Effets relativistes',
    effectsNote: 'Désactivez-les un à un pour voir ce que chacun change. Activez les trois effets pour retrouver le modèle complet.',
    overlays: 'Repères',
    visual: 'Réglages visuels',
    visualNote: 'Aucune valeur physique : ils changent l’image, pas le modèle.',
    size: 'La taille de ce trou noir',
    computed: 'Valeurs calculées',
    horizonDiameter: 'Diamètre de l’horizon',
    luminosity: 'Puissance émise par le disque',
    efficiency: 'Énergie de masse changée en lumière',
    computedNote: 'Déduites de la masse, de la luminosité et du rayon interne. Une petite part de la lumière émise tombe dans le trou noir.',
    edgeNote: 'Au-delà de la dernière orbite stable, le modèle est une approximation : il ne dit pas ce qui arrête le disque.',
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
    temperature: 'Température maximale, selon le modèle',
    band: 'Maximum du rayonnement',
    tide: 'Étirement de marée à l’horizon, sur 2 m',
    hawking: 'Température de Hawking',
    paused: 'Temps suspendu',
    presets: 'Masses réelles',
  },
  model: {
    lead: 'Ce que montre cette scène, et jusqu’où lui faire confiance.',
    simple,
    notes: modelNotes,
    method,
    constants: 'Constantes utilisées',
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
    horizon: 'Horizon, taille sans déviation',
    photonSphere: 'Sphère de photons, taille sans déviation',
    disk: 'Disque d’accrétion',
    redshift: 'Lumière rougie : fréquence −{v} %',
    clock: 'Ici, {v} min s’écoulent quand il passe 1 h au loin',
  },
  diagnostic: 'Moteur en préparation, rotation {v}. Les valeurs et les textes affichés restent ceux d’un trou noir immobile. En magenta : lumière dont le trajet n’est pas résolu.',
  diagnosticLook: {
    fixed: 'Exposition fixe : l’éclat se compare d’une rotation à l’autre.',
    camera: 'Exposition adaptée à la lumière reçue, comme un appareil photo : l’éclat ne se compare plus d’une vue à l’autre.',
    aether: 'Contraste du disque adouci. C’est un choix artistique, pas un calcul.',
    doubt: 'Confiance dans l’image. En bleu : bord de l’ombre, lissé. En ambre : pixel où le verdict direct ne tranche pas partout, plus vif quand la zone est large. En rouge : verdict contredit par le trajet suivi.',
  },
  diagnosticState: { preparing: 'Le moteur en préparation se compile. L’image reste celle d’AETHER.', refused: 'Cette carte graphique refuse le moteur en préparation. L’image reste celle d’AETHER.' },
  dock: { pause: 'Suspendre le temps', resume: 'Relancer le temps', labels: 'Nommer ce que l’on voit', short: { pause: 'Pause', resume: 'Reprendre', labels: 'Repères' } },
};

export type SingularityCopy = typeof fr;
