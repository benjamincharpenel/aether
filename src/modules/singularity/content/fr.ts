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
  rotatingBlackHole: 'Choisissez un trou noir qui tourne, dans Expérimenter. L’ombre se décale et s’aplatit d’un côté. En trait plein, la dernière orbite stable ; en petits points, la limite statique.',
};

/** Where the sentence above would be wrong once the hole rotates: places that are no longer round. */
const whereRotating: Partial<Record<PhenomenonId, string>> = {
  eventHorizon: 'Invisible, caché dans l’ombre. Aucun cercle ne le montre ici : autour d’un trou noir qui tourne, il n’est plus une sphère.',
  shadow: 'La grande tache noire, dont le disque cache une partie. La courbe suit son bord calculé : ce n’est plus un cercle.',
  photonSphere: 'Invisible elle aussi. La rotation l’étale en une région, dont la lumière dessine le bord de l’ombre.',
};

/** Name of a phenomenon that is no longer the same thing once the hole rotates. */
const titleRotating: Partial<Record<PhenomenonId, string>> = { photonSphere: 'Région photonique' };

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
  rotatingBlackHole: 'Et si le trou noir tournait ?',
};

const c = (label: string, hint?: string): Control => (hint ? { label, hint } : { label });

const modelNotes: Record<'exact' | 'approximated' | 'artistic' | 'missing', { title: string; items: Statement[] }> = {
  exact: {
    title: 'Calculé dans le modèle',
    items: [
      { id: 'exact.lightPaths', evidence: 'calculated', sources: ['bardeen1972', 'perlick2022'], basis: ['model:kerrLight'], text: 'Trajectoires de la lumière : géodésiques nulles de la métrique de Kerr, avec ou sans rotation, comparées rayon par rayon à une méthode indépendante dans les tests. Tout contre le bord de l’ombre, aucune précision n’est garantie.' },
      { id: 'exact.shifts', evidence: 'calculated', sources: ['bardeen1972', 'cunningham1975'], basis: ['model:shifts', 'model:kerrOrbits'], text: 'Décalage total de la lumière d’un gaz en orbite circulaire, vu par un observateur immobile. Il comprend la gravitation, le mouvement du gaz et l’entraînement de l’espace.' },
      { id: 'exact.disk', evidence: 'calculated', sources: ['pageThorne1974', 'luminet1979'], basis: ['model:thinDisk'], text: 'Répartition de la lumière dans le disque : solution relativiste d’un disque mince, à couple nul au bord interne, refaite pour chaque rotation.' },
      { id: 'exact.stars', evidence: 'observed', sources: ['hyg', 'ballesteros2012'], basis: ['model:stars'], text: 'Positions et éclats de 41 487 étoiles, jusqu’à la [[magnitude|magnitude]] 8, et couleurs de toutes sauf 112.' },
    ],
  },
  approximated: {
    title: 'Approché',
    items: [
      { id: 'approximated.farField', evidence: 'approximation', sources: [], basis: ['model:farField', 'model:lightPaths'], text: 'Si la carte graphique refuse le calcul de la rotation, le premier moteur d’AETHER prend le relais. Il ne connaît que les trous noirs sans rotation, et courbe la lumière lointaine par la formule du champ faible. Les valeurs affichées sont alors aussi sans rotation.' },
      { id: 'approximated.layer', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'La lumière traverse le disque en un point, dans son plan : son épaisseur est ignorée. Son opacité est réglable, sans calcul de transfert radiatif.' },
      { id: 'approximated.steady', evidence: 'approximation', sources: [], basis: ['model:kerrLight'], text: 'Changer la rotation compare des trous noirs stationnaires. Un vrai trou noir ne change pas de rotation à vue d’œil, et le modèle ne dit rien de ce passage.' },
      { id: 'approximated.split', evidence: 'approximation', sources: ['bardeen1972'], basis: ['model:shifts'], text: 'Séparer effet Doppler et décalage gravitationnel est une convention. On compare ici le gaz à un observateur sans moment cinétique, que la rotation de l’espace emporte : la vitesse du gaz et cet entraînement vont à l’effet Doppler, le reste à la gravitation. Un autre choix partagerait les deux effets autrement, sans changer leur produit.' },
      { id: 'approximated.delay', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'Le retard de la lumière est ignoré : tout le disque est montré au même instant.' },
      { id: 'approximated.edge', evidence: 'approximation', sources: ['pageThorne1974'], basis: ['model:thinDisk'], text: 'Un bord interne plus loin que la dernière orbite stable : le modèle y garde un couple nul, c’est-à-dire qu’aucun frottement ne transmet de rotation à travers le bord. Il ne dit pas ce qui arrête le disque.' },
      { id: 'approximated.stars', evidence: 'approximation', sources: [], basis: ['model:stars'], text: 'Les étoiles sont traitées comme de petites taches, que la lentille étire. Une vraie étoile resterait ponctuelle et changerait d’éclat. Leur contraste est comprimé pour l’écran.' },
    ],
  },
  artistic: {
    title: 'Artistique',
    items: [
      { id: 'artistic.disk', evidence: 'artistic', sources: [], basis: ['model:diskLayer'], text: 'Texture du gaz, teinte et éclat général du disque, halo lumineux, grain de l’image. Le défilement des filaments est une animation, réglée sur la vitesse orbitale du modèle.' },
      { id: 'artistic.brightness', evidence: 'artistic', sources: [], basis: ['model:thinDisk', 'model:diskLayer'], text: 'La répartition de la lumière suit le modèle relativiste, mais son maximum est toujours ramené au même niveau, pour que le disque reste lisible quand vous changez ses réglages. Deux disques peuvent donc paraître aussi lumineux et émettre des puissances très différentes.' },
      { id: 'artistic.treatment', evidence: 'artistic', sources: [], basis: ['model:lightTreatment'], text: 'Trois traitements de la lumière, au choix. Aucun ne touche aux trajets, aux décalages, ni aux valeurs affichées. Le mode Scientifique garde une exposition fixe, mais reste une image : maximum du disque ramené au même niveau à chaque rotation, teinte choisie, spectre réduit à trois couleurs, halo et courbe de contraste.' },
      { id: 'artistic.milkyWay', evidence: 'artistic', sources: [], basis: ['model:milkyWay'], text: 'Nuages et poussières de la Voie lactée : la bande suit le vrai plan galactique, ses détails sont inventés.' },
      { id: 'artistic.sky', evidence: 'artistic', sources: [], basis: ['model:stars'], text: 'Le ciel est celui de la Terre, placé derrière un trou noir imaginaire. Les masses proposées sont réelles, l’image ne reconstitue aucun de ces objets.' },
    ],
  },
  missing: {
    title: 'Absent de cette version',
    items: [
      { id: 'missing.returning', evidence: 'approximation', sources: ['li2005'], basis: ['model:thinDisk'], text: 'La lumière que le disque se renvoie à lui-même. Elle compte peu sans rotation, et beaucoup près de la rotation maximale : plus d’un quart de l’énergie émise à 0,9999 selon une étude publiée.' },
      { id: 'missing.matter', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'Les champs magnétiques, les jets et la matière en chute libre sous la dernière orbite stable.' },
      { id: 'missing.camera', evidence: 'approximation', sources: [], basis: ['model:lightPaths'], text: 'Le mouvement propre de la caméra : elle est immobile à chaque instant, sans aberration ni effet Doppler dû à son déplacement.' },
    ],
  },
};

/** The same four headings in plain words. */
const simple: Statement[] = [
  { id: 'simple.image', evidence: 'calculated', sources: ['bardeen1972'], basis: ['model:kerrLight'], text: 'La forme de l’image est calculée : pour chaque point de l’écran, le programme suit un rayon de lumière autour du trou noir, qu’il tourne ou non, selon les équations d’Einstein.' },
  { id: 'simple.disk', evidence: 'approximation', sources: [], basis: ['model:diskLayer'], text: 'Le disque de gaz est simplifié : c’est une fine couche régulière. Les vrais disques sont plus turbulents et plus compliqués.' },
  { id: 'simple.choices', evidence: 'artistic', sources: ['hyg'], basis: ['model:diskLayer', 'model:milkyWay', 'model:stars'], text: 'La couleur orangée, les filaments, le halo et la luminosité d’ensemble sont des choix visuels. La Voie lactée du fond est dessinée, mais ses étoiles brillantes sont à leur vraie place.' },
  { id: 'simple.missing', evidence: 'approximation', sources: [], basis: ['model:kerrLight'], text: 'Il manque des choses : certains trous noirs lancent des jets de matière, et les vrais disques sont traversés de champs magnétiques.' },
];

/** For experts: how the numbers are obtained and where they stop being reliable. */
const method: { title: string; items: Statement[] } = {
  title: 'Méthode et limites numériques',
  items: [
    { id: 'method.integration', evidence: 'approximation', sources: [], basis: ['model:kerrLight'], text: 'Intégration de Runge-Kutta d’ordre 4, par pas de 0,07 à 0,2 radian environ selon la qualité, 300 à 800 pas au plus. Près du bord de l’ombre, plusieurs rayons par pixel. Un rayon sans réponse est peint en magenta, jamais en noir.' },
    { id: 'method.precision', evidence: 'approximation', sources: [], basis: ['model:kerrLight'], text: 'La carte graphique calcule en simple précision, soit environ 7 chiffres significatifs. Ce qui ne dépend pas du pixel est préparé en double précision.' },
    { id: 'method.values', evidence: 'calculated', sources: ['prsa2016', 'codata2022'], basis: ['model:figures'], text: 'Les valeurs affichées sont calculées à part, en double précision, à partir de GM☉ et non de G × M : leur précision ne dépend pas de celle de G.' },
    { id: 'method.rounding', evidence: 'approximation', sources: [], basis: ['model:figures'], text: 'Les nombres sont arrondis à trois chiffres significatifs, les comparaisons à deux.' },
  ],
};

export const fr = {
  intro:
    'Un trou noir et son disque de gaz, calculés avec la relativité générale.',
  whereLabel: 'Où regarder',
  frame: 'Se placer au meilleur point de vue',
  article: 'Lire l’article complet dans l’Atlas',
  where,
  whereRotating,
  titleRotating,
  questions,
  /** Said above the explanations while an effect is off: the picture no longer follows them. */
  effectOff: 'Un effet relativiste est coupé dans Expérimenter. L’image ne suit plus ces explications, qui décrivent le modèle complet.',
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
    shadowNowSides: ['Largeur apparente de l’ombre, d’ici', 'Hauteur apparente de l’ombre, d’ici'] as [string, string],
    shadowFarSides: ['Largeur de l’ombre, vue de très loin', 'Hauteur de l’ombre, vue de très loin'] as [string, string],
    horizonGirth: 'Horizon, diamètre d’après son tour à l’équateur',
    horizonRadius: 'Horizon, valeur de la coordonnée r',
    lightWith: 'Orbite de la lumière, dans le sens du disque',
    lightAgainst: 'Orbite de la lumière, en sens contraire',
    rotation: 'Rotation du trou noir',
    none: 'Aucune : 0',
    staticLimit: 'Limite statique, dans le plan du disque',
    iscoRadius: 'Rayon de la dernière orbite stable',
    efficiency: 'Énergie de masse changée en lumière',
  },
  radii: {
    horizon: 'Horizon, {v} r_s',
    photonSphere: 'Sphère de photons, {v} r_s',
    shadow: 'Ombre vue de loin, {v} r_s',
    isco: 'Dernière orbite stable, {v} r_s',
    lightWith: 'Lumière tournant avec le disque, {v} r_s',
    lightAgainst: 'Lumière tournant à contresens, {v} r_s',
    captionRotating: 'Coordonnée r de chaque lieu, dans le plan du disque. Elle les range du plus proche au plus lointain, sans être une distance mesurée. En pointillé, ce que l’on ne voit pas. L’ombre n’y figure pas : c’est une image, et ce n’est plus un cercle.',
    caption: 'Rayons à l’échelle. En pointillé, ce que l’on ne voit pas. L’ombre n’est pas un lieu : c’est la taille de la tache noire pour l’œil.',
  },
  bands: { xray: 'Rayons X', ultraviolet: 'Ultraviolet', visible: 'Visible', infrared: 'Infrarouge' },
  experiment: {
    physical: 'Paramètres physiques',
    physicalNote: 'Ils entrent dans les équations du modèle.',
    effects: 'Effets relativistes',
    effectsNote: 'Désactivez-les un à un pour voir ce que chacun change. Ce sont alors des expériences de pensée : aucun trou noir ne se comporte ainsi. Activez les trois effets pour retrouver le modèle complet.',
    /** One for each effect, while it is off. */
    effectsOff: {
      lensing: 'Courbure coupée : la tache noire n’est plus une ombre. C’est l’horizon, dessiné comme une boule que rien ne déforme. L’arche et l’anneau disparaissent avec la courbure.',
      doppler: 'Doppler coupé : ni la vitesse du gaz ni l’espace qui l’emporte ne changent plus sa lumière. Les deux côtés du disque se valent.',
      redshift: 'Décalage gravitationnel coupé : la lumière ne perd plus d’énergie en remontant. Le bord intérieur paraît plus vif qu’il ne le serait.',
    },
    effectsMeasures: 'Les mesures et les valeurs calculées restent celles du modèle complet.',
    overlays: 'Repères',
    visual: 'Réglages visuels',
    visualNote: 'Aucune valeur physique : ils changent l’image, pas le modèle.',
    size: 'La taille de ce trou noir',
    rotation: {
      names: { against: 'À contresens du disque', againstFast: 'Rapide, à contresens du disque', rest: 'Sans rotation', slow: 'Dans le sens du disque', fast: 'Rapide, dans le sens du disque', extreme: 'Presque maximale' },
      notes: {
        discovery: 'Chaque position du curseur montre un autre trou noir, de même masse, qui tourne depuis toujours ainsi. Le curseur ne fait pas accélérer le même.',
        enthusiast: 'De −0,998 à +0,998 fois la rotation maximale. Chaque valeur est un trou noir stationnaire : on compare des configurations, on ne simule pas leur évolution.',
        expert: 'Spin a = Jc/(GM²), positif dans le sens du disque. Métriques de Kerr stationnaires, comparées l’une après l’autre. Le disque reste dans le plan équatorial. Borne à 0,998 : la lumière avalée limite la rotation dans le modèle de Thorne.',
      },
      notable: 'Rotations remarquables',
      previous: 'Rotation remarquable précédente', next: 'Rotation remarquable suivante', rest: 'Revenir à zéro',
      unavailable: {
        preparing: 'Le calcul de la rotation se prépare.',
        refused: 'Votre carte graphique refuse le calcul de la rotation. Le trou noir affiché, et toutes les valeurs, sont ceux d’un trou noir sans rotation.',
        failed: 'Le calcul de la rotation n’a pas pu être chargé. Le trou noir affiché, et toutes les valeurs, sont ceux d’un trou noir sans rotation. Rechargez la page pour réessayer.',
        chosen: 'Moteur sans rotation, choisi depuis la console. Toutes les valeurs sont celles d’un trou noir sans rotation.',
      },
    },
    follow: {
      label: 'Suivre la dernière orbite stable',
      hint: 'Le bord du disque s’accorde à la rotation choisie',
      held: 'Vous aviez demandé {asked}. Avec cette rotation, le modèle n’a pas d’orbite circulaire stable aussi près : le disque commence à {applied}. Votre choix reviendra dès qu’il sera possible.',
    },
    horizonGirth: 'Horizon, diamètre d’après son tour à l’équateur',
    horizonRadius: 'Horizon, valeur de la coordonnée r',
    horizonNote: 'Deux tailles pour un même horizon. Son tour à l’équateur ne dépend que de la masse. La coordonnée r, elle, diminue quand la rotation est plus rapide : c’est un repère de calcul, pas une distance. Ni l’une ni l’autre n’est la taille de la tache noire, qui est une image.',
    notDefined: 'Dépend de la chute, avec rotation',
    computed: 'Valeurs calculées',
    horizonDiameter: 'Diamètre de l’horizon',
    luminosity: 'Puissance émise par le disque',
    efficiency: 'Énergie de masse changée en lumière',
    computedNote: 'Déduites de la masse, de la rotation, de la luminosité et du rayon interne. Une petite part de la lumière émise tombe dans le trou noir.',
    edgeNote: 'Au-delà de la dernière orbite stable, le modèle est une approximation : il ne dit pas ce qui arrête le disque.',
    reset: 'Rétablir les valeurs initiales',
    massNote:
      'L’image ne change pas avec la masse : dans ce modèle, un trou noir dix fois plus massif est le même, dix fois plus grand. Seules les valeurs calculées changent.',
    thinDiskWarning:
      'Hors du domaine usuel du disque mince (1 à 30 % de la limite d’Eddington) : la température est indicative.',
    sgrNote: 'Le vrai Sagittarius A* accrète bien moins que cela, et n’a pas de disque mince.',
    controls: {
      mass: c('Masse', 'Masses solaires'),
      spin: c('Rotation du trou noir', 'Négative : à contresens du disque'),
      eddington: c('Luminosité', 'Fraction de la limite d’Eddington'),
      innerRadius: c('Rayon interne du disque', 'Au plus près : la dernière orbite stable'),
      outerRadius: c('Rayon externe du disque'),
      lensing: c('Courbure de la lumière', 'Sans elle, les rayons vont tout droit'),
      doppler: c('Effet Doppler', 'Mouvement du gaz, entraînement de l’espace compris'),
      redshift: c('Décalage gravitationnel', 'Énergie perdue pour s’éloigner du trou noir'),
      labels: c('Annotations'),
      guides: c('Orbites de référence', 'Trait plein : dernière orbite stable. Pointillé : orbites de la lumière. Petits points : limite statique'),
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
    rotation: 'Rotation du trou noir',
    shadowWidth: 'Ombre, largeur',
    shadowHeight: 'Ombre, hauteur',
  },
  annotations: {
    shadow: 'Ombre',
    ring: 'Anneau de photons',
    lensing: 'Face arrière du disque, image déviée',
    approaching: 'Le gaz s’approche',
    receding: 'Le gaz s’éloigne',
    isco: 'Dernière orbite stable, {v} r_s',
    staticLimit: 'Limite statique : dessous, rien ne reste immobile',
    horizonRotating: 'Horizon : invisible, au fond de l’ombre',
    photonRegion: 'Région photonique : sa lumière dessine ce bord',
    horizon: 'Horizon, taille sans déviation',
    photonSphere: 'Sphère de photons, taille sans déviation',
    disk: 'Disque d’accrétion',
    redshift: 'Lumière rougie : fréquence −{v} %',
    clock: 'Ici, {v} min s’écoulent quand il passe 1 h au loin',
  },
  engineMissing: 'La rotation du trou noir n’est pas disponible sur cet appareil. L’image et les valeurs sont celles d’un trou noir sans rotation.',
  /** Diagnostic access only. */
  diagnostic: 'Confiance dans l’image. En bleu : bord de l’ombre, lissé. En ambre : pixel où le verdict direct ne tranche pas partout, plus vif quand la zone est large. En violet : une petite part de la lumière n’a pas de réponse, plus vif à partir de 3 %. En rouge : verdict contredit par le trajet suivi. En magenta : lumière dont le trajet n’est pas résolu.',
  dock: { pause: 'Suspendre le temps', resume: 'Relancer le temps', labels: 'Nommer ce que l’on voit', short: { pause: 'Pause', resume: 'Reprendre', labels: 'Repères' } },
};

export type SingularityCopy = typeof fr;
