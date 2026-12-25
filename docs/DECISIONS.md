# Décisions

Chaque entrée : le choix, la raison, ce qui ferait changer d'avis.

### 1. Intégrer les géodésiques plutôt que déformer l'écran
Une déformation d'écran est rapide mais ne sait montrer ni l'arrière du disque, ni l'anneau de photons. L'équation x″ = −(3/2) h² x / r⁵ donne la forme exacte des rayons pour un coût par pas très faible. *À revoir* avec Kerr, qui demande d'autres équations.

### 2. Schwarzschild avant Kerr
Un modèle simple, entièrement testé, plutôt qu'un modèle plus riche invérifiable à ce stade. L'absence de rotation est annoncée dans l'application.

### 3. Échelle sans dimension
La scène est en unités de r_s. L'image ne dépend donc pas de la masse, et l'application le dit au lieu de simuler un changement.

### 4. Teinte du disque artistique
La vraie température placerait souvent le maximum dans l'ultraviolet ou les rayons X. La teinte affichée est un réglage visuel ; la vraie valeur est calculée à côté.

### 5. Vraies étoiles, Voie lactée procédurale
Le catalogue HYG (415 ko de données, magnitude 8) donne un ciel reconnaissable. Une image de la Voie lactée aurait pesé plusieurs mégaoctets. Elle est générée et étiquetée artistique. Le fichier est encodé en base64 dans un `.txt` : certains hébergeurs refusent un type binaire inconnu, et la compression HTTP annule presque le surcoût.

### 6. Caméra maison (`OrbitRig`)
Zoom logarithmique, vols interruptibles, observation automatique et reprise en main demandaient de contourner OrbitControls. Sans React ni three.js, elle se teste directement.

### 7. Post-traitement maison
Une seule chaîne (scène, halo, composition), avec échelle de rendu variable, au lieu d'une dépendance supplémentaire. Drei reste utilisé pour la mesure de performance.

### 8. TypeScript 6.0
typescript-eslint 8 exige une version inférieure à 6.1. *À revoir* dès qu'il accepte TypeScript 7.

### 9. Contenu dans le module, sources communes
Les textes de SINGULARITY voyagent avec lui et ne sont chargés qu'avec lui. Les références sont centralisées pour être vérifiées une fois.

### 10. Pas de bibliothèque de traduction
Deux langues et un objet typé suffisent : une clé manquante est une erreur de compilation.

### 11. Son coupé par défaut, synthétisé
Les navigateurs exigent un geste, et un son imprévu dérange. Ambiance artistique : elle ne prétend représenter aucun signal réel.

### 12. Tests de bout en bout sans cadre
Un petit exécuteur sur Playwright suffit pour neuf scénarios. *À revoir* si leur nombre double.

### 13. L'Atlas partage la place du panneau
Une seconde colonne aurait mangé la scène. Le panneau montre le module ou l'Atlas, à la même place, et la touche `A` passe de l'un à l'autre.

### 14. Les textes du module viennent de l'Atlas
Un panneau, une infobulle et un article qui expliquent la même chose finissent par se contredire. Il n'y a plus qu'un texte, découpé par niveau.

### 15. L'aspect plutôt que la grandeur
Typer « longueur » n'empêche pas de comparer un rayon à un diamètre. Typer l'aspect rend l'erreur impossible.

### 16. Formules en gabarits
La même chaîne donne l'écriture littérale et l'écriture chiffrée, et un test l'évalue. Une faute de frappe dans une équation fait échouer les tests.

### 17. KaTeX, chargé à la demande
Rendu fidèle et MathML pour les lecteurs d'écran, 77 ko compressés. Débutants et contemplatifs ne les téléchargent pas. Un petit greffon de build retire les polices en double.

### 18. Pas d'icône d'information
Une vingtaine de « i » aurait encombré l'écran. Un soulignement pointillé sous l'unité suffit à dire que l'on peut demander.

### 19. Dire jusqu'où une source a été vérifiée
Certains sites d'éditeurs restent hors d'atteinte depuis l'environnement de développement. Plutôt que de le taire, chaque source porte un champ `access` et l'interface l'affiche.

### 20. Quatre intentions plutôt qu'un menu
Explorer, Comprendre, Expérimenter, Contempler : des verbes que tout le monde connaît. L'existant est conservé dessous ; seuls les chemins changent.

### 21. Des mots avant des icônes
Quatre mots courts prennent moins d'attention que dix symboles à déchiffrer. Les icônes restent là où le mot ne tient pas.

### 22. La visite se valide par le geste
Appuyer sur « Suivant » n'apprend rien. Tourner la caméra apprend à tourner la caméra. « Passer cette étape » reste toujours possible.

### 23. Une courbe continue pour la contemplation
Enchaîner des vols arrête la caméra à chaque vue. Une courbe unique ne s'arrête jamais. *À revoir* si un module a besoin de plans fixes.

### 24. Le voyage ne reprend pas seul
Après que l'on a pris la main, une reprise automatique ferait croire que la commande a échappé. On le relance d'un bouton.

### 25. Les mesures attendent
Au niveau Découverte, elles se demandent. Aucune n'est supprimée, et le choix est retenu.

### 26. Une seule table de raccourcis
Le clavier l'exécute et l'aide l'affiche. Elles ne peuvent plus diverger.

### 27. Un serif pour les titres (remplacée par la 76)
Six caractères ont été comparés sur la vraie scène. Cormorant devient trop fin en petit, Fraunces et Literata sont trop présents, Source Serif reste neutre. Newsreader garde du caractère à 21 px et prend peu de largeur. Coût : 132 ko de police pour les lettres courantes.

### 28. Pas de verre dépoli par défaut
Un flou placé devant une scène qui change est recalculé à chaque image. Une surface presque opaque donne la même hiérarchie. Le verre reste un réglage.

### 29. L'interface se retire seule
Demander de masquer l'interface suppose de savoir que c'est possible. Un léger retrait après 12 secondes laisse la scène respirer sans rien cacher. Le fondateur l'a gardé, à condition qu'il se règle et se coupe.

### 30. Des images prises par le moteur
Un script reprend les vues du module. Elles ne peuvent pas mentir sur ce que l'on trouvera, et se refont en une commande.

### 31. Le niveau au pied du panneau
On le choisit une fois. En tête, il repoussait la lecture et ajoutait une troisième rangée de commandes.

### 32. Des graisses moyennes, réglées à l'œil (remplacée par la 76)
Titres à 540 et questions à 500, après comparaison de quatre combinaisons sur la scène réelle. Newsreader est une police variable : ces valeurs ne coûtent aucun fichier de plus. *À revoir* si l'interface passe un jour sur fond clair, où ces graisses paraîtraient lourdes.

### 33. Pas de musique en attendant
L'identité sonore est une version à part entière. Un son provisoire donnerait une fausse idée d'AETHER et finirait par rester.

### 34. Des registres typés, et des documents écrits à partir d'eux
Sources, modèles, corrections et ressources vivent dans le code, où l'application et les tests les lisent. Quatre documents en sont tirés par `npm run docs`. Un écart entre ce qui est écrit et ce qui est affiché devient impossible.

### 35. Une source ou un fondement, sinon rien
Toute affirmation étiquetée renvoie à une source, à un modèle, à une formule ou à une courte dérivation. Des tests le refusent autrement. Citer un article ancien parce qu'il est célèbre n'est pas une preuve : l'article de 1916 ne parle pas d'horizon.

### 36. Open Knowledge au-dessus de la scène, pas à côté
Une cinquième intention aurait alourdi la navigation. On y entre par la touche `K`, l'onglet Modèle, l'Atlas, les crédits, ou en touchant une référence. Elle est chargée à la première ouverture.

### 37. Le build refuse un avis de licence manquant
La liste vient de ce qui est réellement livré, pas de `package.json`. On y a trouvé une licence différente de celle annoncée.

### 38. Un signalement local, sans promesse
Sans adresse pour le recevoir, un bouton « Envoyer » mentirait. L'application prépare un texte et dit qu'il n'est pas envoyé.

### 39. Documenter l'écart du disque plutôt que le corriger seul
Le profil newtonien donne une température 23 % trop haute. Le remplacer change l'image : c'est au fondateur de choisir. En attendant, l'application le dit.

### 40. L'intégration continue ne tourne pas à chaque envoi
Le dépôt était privé et les minutes décomptées (il est public au 24 décembre 2026 : E-25). Elle s'exécute sur les demandes de fusion, sur `main` et à la main.

### 41. La nature d'un modèle n'est pas l'étiquette d'une affirmation
Les fiches de modèles reprenaient les cinq étiquettes, et le disque mince devenait une « hypothèse ». Elles disent maintenant ce qu'est le modèle. Les étiquettes restent pour les affirmations.

### 42. Licence, droits et utilisation, trois lignes
« Seulement citée » décrivait un usage à la place d'une licence. Une fiche sépare désormais les trois. Ce qui n'a pas été lu s'écrit une fois, en mots, sans rien déduire.

### 43. L'équation affichée et l'équation écrite se contrôlent l'une l'autre
Chaque équation existe en texte, pour la recherche et les documents, et en TeX, pour l'affichage. Un test compare les deux signe par signe.

### 44. Le focus revient d'où il est parti
Revenir en arrière redonne le focus à la carte ouverte ; fermer un dialogue, à ce qui l'avait ouvert. L'élément est noté à l'ouverture : ensuite, l'interface est inerte et l'a déjà perdu.

### 45. Le profil relativiste du disque attend la 0.3.0
Retenu par le fondateur, préparé dans [DISK_PROFILE.md](DISK_PROFILE.md), non implémenté. Le profil et le rendement changeront ensemble : orientation confirmée, sous réserve de validation scientifique et technique.

### 46. Une partition en code, jouée par de vrais instruments
La synthèse en direct donnait un bourdon. Une musique générée par IA aurait des droits incertains. La partition est écrite en code et jouée par des enregistrements CC0 : timbres réels, droits lisibles, correction à la note près.

### 47. Dix mesures par vue
Le tempo vient de la caméra : 42 secondes par vue, donc 57,14 battements par minute. L'accord tient à la forme, pas à une horloge : la musique n'est jamais coupée ni étirée pour suivre l'image.

### 48. Le son est dans la visite, pas dans les préférences
Les volumes sont gardés, l'activation ne l'est pas. Une page qui se recharge est muette, comme le navigateur et la courtoisie le demandent. *Précisée par la décision 52 : le choix du silence, lui, est retenu.*

### 49. Le son ne suit plus la caméra
L'ancienne ambiance s'ouvrait en s'approchant. Elle changeait à chaque geste et suggérait un signal. Seule l'entrée en contemplation avance les cordes graves, en plusieurs secondes.

### 50. Lire en flux, en deux formats
Décodée d'un bloc, la musique occuperait 150 Mo. Opus d'abord, MP3 pour les navigateurs qui ne le lisent pas. Un visiteur n'en télécharge qu'un.

### 51. La limite de confort ralentit, elle ne coupe pas
Au-delà de 3 degrés par seconde, la caméra garde son trajet et le parcourt moins vite. L'interface le dit quand cela arrive.

### 52. Le son commence en entrant
Décision du fondateur. Le bouton d'entrée active le son, l'écran l'annonce, et l'on peut entrer en silence au même endroit.

**Compatibilité avec la charte : aucune contradiction relevée.** L'article 04 demande que le silence reste un choix accessible et que les préférences de silence soient respectées ; les articles 02 et 08, que l'utilisateur garde le contrôle. L'annonce avant le geste, l'autre entrée, le silence retenu et la touche `S` y répondent. Ce qui change est une règle interne plus stricte, « éteint par défaut », posée au début de RESONANCE. La charte n'est pas modifiée.

### 53. Adoucir par le jeu, pas par le volume
La variation est une partition à part. La première version reste identique à l'octet près, pour comparer deux choses justes. Les deux ont le même niveau général : une version plus faible paraîtrait plus douce sans l'être.

### 54. La patience des tests se compte en temps de la scène
La scène n'avance jamais de plus d'un dixième de seconde par image. Attendre à l'horloge faisait échouer les machines lentes ; allonger les délais aurait caché de vraies pannes. Une attente dure donc autant de temps *de la scène* partout, et une mesure se fait sur une image au repos.

### 55. La variation douce est la musique de SINGULARITY
Choix du fondateur après écoute, 22 décembre 2026. La première version reste dans le dépôt, hors de l'application.

### 56. La recherche vit hors de l'application
`research/` a ses propres outils et n'est importé par rien. Les valeurs de référence en sortent une fois, figées dans un fichier : un test ne se compare jamais à une copie de lui-même.

### 57. Les choix de la phase A sont validés
Par le fondateur, le 22 décembre 2026 : trajets en temps de Mino sans singularité polaire ; spin de −0,998 à 0,998, nul à l'ouverture, compté par rapport au disque ; caméra immobile ; bord interne à la dernière orbite stable ; moteur actuel gardé comme référence et repli ; profil et rendement corrigés ensemble. Trois traitements de l'éclat seront comparés en phase D. Les autres extensions sortent de la 0.3.0.

### 58. Un rayon non résolu n'est pas un rayon capturé
Peindre en noir ce que l'on n'a pas su calculer ferait passer une limite de calcul pour un trou noir. Trois issues, pas deux.

### 59. Les événements d'un pas sont triés avant d'être crus
Arrêter le rayon d'abord perdait un passage dans le disque situé plus tôt dans le même pas.

### 60. Pas de sinus ni de cosinus de la carte graphique dans les trajets
La norme leur laisse une erreur d'environ 5 × 10⁻⁴. Des polynômes, appelés une fois par événement, divisent l'erreur par dix-huit au centile 99.

### 61. Rien ne se branche par accident
Un test échoue si un fichier de l'application importe la physique de Kerr. La phase D le retirera en connaissance de cause.

### 62. Le côté de la barrière, pas le signe d'un arrondi
Revue de la phase B : un rayon parti tangentiellement était dit capturé ou échappé selon l'arrondi. Le potentiel radial n'a qu'un minimum hors de l'horizon ; c'est la position de la caméra par rapport à lui qui décide. Aucun seuil ajouté pour faire passer un cas.

### 63. « Indécidable » est une réponse
Sur une orbite critique, à l'arrondi près, `verdict` le dit. La tolérance vient d'une mesure de l'arrondi, pas d'un réglage.

### 64. Le bord de l'ombre se cherche dans le repère principal
Près de la limite statique, un observateur immobile peut voir le trou noir jusque derrière lui. Chercher autour de sa direction « avant » n'y a plus de sens. Réduire le domaine aurait caché le défaut.

### 65. Les frontières d'un trajet lui appartiennent
Partir sur une surface d'arrêt et sortir : fini, zéro pas. Partir en dehors : une erreur, pas un budget épuisé.

### 66. Citée n'est pas lue
Trois statuts là où il y en avait un : extraits lus, citée par d'autres sans avoir été consultée, non consultée. Un test compare le registre à PHYSICS.md.

### 67. Huit configurations de comparaison pour la phase C
Demande du fondateur, 24 décembre 2026. Les six existantes, plus la vue rapprochée et la vue par la tranche avec un bord interne à 6 r_s. Exposition identique avant et après.

### 68. Le flux du disque se calcule sans rien soustraire
La formule publiée retranche des nombres presque égaux près du bord, et rend des flux négatifs en simple précision. Une intégrale dont tous les termes sont positifs donne le même résultat, sans écrêtage. La formule publiée sert de contrôle.

### 69. Un disque tronqué est une hypothèse de plus, pas une formule de plus
Les équations valent pour tout bord au-delà de la dernière orbite stable. Annuler le couple à cet endroit est un choix, chiffré et à annoncer. Un bord plus proche est refusé, jamais corrigé en silence.

### 70. La table range ce qui est lisse, le shader écrit ce qui s'annule
Aucune table de la température ne suit sa pente verticale au bord. Séparer les deux donne un zéro exact et tient le critère avec 256 valeurs.

### 71. La luminosité compte la lumière avalée
C'est la définition des articles et du réglage actuel. La part avalée et celle qui revient sur le disque sont mesurées et écrites, non corrigées.

### 72. L'exposition ne compense pas la physique
Décision du fondateur. Le nouveau profil éclaircit le disque ; aucun réglage n'est touché pour le masquer. L'image d'abord comme elle est, le choix artistique ensuite.

### 73. Le modèle du disque vit dans `core/physics`
L'image et les formules de l'Atlas en ont besoin, et `knowledge` ne peut rien importer d'un module. Une seule écriture des équations.

### 74. Une référence visuelle ne se réécrit pas, elle se remplace
Les 19 vues d'avant C.2 restent la référence jusqu'à la validation du fondateur, et l'outil refuse de les réécrire. L'ancien profil, remis dans le shader d'aujourd'hui, doit les redonner au bit près.

### 75. Comparer avec le vrai rendu
Une page autonome embarque les classes de l'application, ciel et halo compris. Le fondateur voit sur sa carte ce que le programme fait vraiment.

### 76. Poppins, et rien d'autre
Décision du fondateur, qui remplace les décisions 27 et 32. Deux graisses, 400 et 500. Un seul défaut sérieux : pas de chiffres à largeur fixe, ni de lettres grecques. Plutôt qu'une autre famille pour les nombres, qui se verrait, les chiffres de Poppins sont replacés sur une largeur commune dans une police dérivée de 2,7 Ko. Sa licence le permet.

### 77. Le numéro de version avance à la main, le commit tout seul
Compter les commits aurait donné un nombre faux dans un dépôt sans historique, et un numéro nouveau pour une virgule. Une livraison est une décision : une commande lui donne son rang. Le commit, lu au moment du build, distingue tout le reste.

### 78. Près de l'horizon, on donne la hauteur
Un rayon arrondi ne peut pas dire à quelle distance de l'horizon on se trouve. Aucun algorithme ne retrouve des chiffres que la question ne contient pas. La hauteur est donc une donnée, et un bord que l'arrondi cache est rendu comme un encadrement, sans valeur que l'on pourrait prendre par erreur.

### 79. La table du disque n'est pas bornée
Sur la carte la moins précise que GLSL autorise, la lecture dépasserait la dernière valeur de moins d'un millionième du flux : deux cents fois moins que l'erreur de la table. Un bornage n'aurait rien changé à l'image ; le shader gelé le reste. Un test tient cette limite.

### 80. Les essais matériels à la fin
Décision du fondateur. Une seule liste, juste avant le déploiement. Le développement avance avec des mesures logicielles, toujours annoncées comme telles.

### 81. Une hauteur ne voyage pas sans son trou noir
Vérifier à chaque appel aurait laissé un oubli possible. La hauteur, son spin et son incertitude forment un seul objet, et le photon porte le spin du trou noir près duquel il a été reçu. Un mélange est refusé plutôt que converti.

### 82. Ce qui est vérifié est ce qui est dessiné
Les trajets de Kerr sont un fragment de shader unique, inclus tel quel par l'image et par la comparaison. Une copie de diagnostic aurait fini par s'écarter.

### 83. Ce qui ne dépend pas du pixel reste en double précision
Près d'un spin extrême, 1 − a perd à lui seul la moitié des chiffres d'une carte graphique. Le processeur prépare l'observateur, les horizons et la table du disque ; le shader ne fait plus que des sommes et des produits.

### 84. Le disque de Kerr emprunte sa texture au shader en service
Elle y est lue au chargement, fonction par fonction, au lieu d'être recopiée ou déplacée. Le shader en service n'est pas touché, et une pièce absente est une erreur immédiate. À revoir si Kerr devient le moteur principal.

### 85. Un moteur en préparation ne s'offre pas
Ni curseur, ni réglage, ni téléchargement : la console d'une page ouverte avec `#debug`, et une phrase à l'écran tant qu'il dessine.

### 86. Le défaut est la version sans morceaux
Un build ordinaire ne contient que les morceaux dont les droits et la diffusion sont confirmés. L'inverse, retirer la musique avant de publier, aurait reposé sur la mémoire de quelqu'un. Un build privé va dans un autre dossier, le dit dans l'application, et ne se fait ni par un service ni pour un aperçu.

### 87. La musique et l'ambiance se relaient
Les morceaux ont été approuvés seuls. Une nappe par-dessus les aurait changés, et aurait coûté 3 Mo et deux lecteurs. L'ambiance garde son rôle : que le lieu ne soit pas muet quand la musique se tait.

### 88. La musique appartient à AETHER, l'ambiance au lieu
La playlist traversera les futurs modules sans s'interrompre. Chaque module garde son ambiance.

### 89. Deux lecteurs, quel que soit le nombre de morceaux
L'un joue, l'autre se prépare 45 secondes avant. Un changement à la main ne croise pas : il attend que le premier soit sorti. Dix clics ne peuvent donc ni se superposer, ni tout télécharger.

### 90. Un lieu se contrôle là où l'on s'en sert
Une copie d'objet avec un champ changé garde le bon type. Plutôt que d'interdire la copie, le seul passage vers la métrique vérifie que les nombres décrivent un même lieu. Quelques additions par photon, rien par pas.

### 91. Le bord de l'ombre se cherche, il ne se devine pas
Multiplier les rayons partout, ou là où l'image contraste, manque un anneau plus fin que l'espace entre deux rayons. Le verdict sait où est le bord : les rayons vont là, et de plus en plus près. Huit suffisent.

### 92. Le traitement de l'éclat vient après le calcul
Une exposition et un exposant, neutres par défaut, qu'un test empêche d'approcher des trajets. Celui de l'interprétation AETHER vaut 1 au repos : l'image validée ne dépend pas d'un choix futur.

### 93. Un shader se compile avant de se montrer
Hors de l'image, puis on demande au programme lui-même s'il est valable. Attendre le premier dessin aurait déjà perdu une image, et laissé un écran noir en cas de refus.

### 94. Un seul moteur principal, à toutes les rotations
Le moteur de Kerr dessine aussi le trou noir immobile. Garder l'ancien à zéro aurait fait sauter l'image au premier mouvement du curseur. L'ancien dessine pendant que l'autre se prépare, prend le relais s'il est refusé, et sert de comparaison.

### 95. On ne mesure que ce qui est dessiné
Mesures, repères et formules partent de la rotation du moteur qui dessine, jamais de celle qui est demandée. Sans moteur capable de tourner, il n'y a ni curseur ni valeur de rotation, et le choix est gardé.

### 96. Un verdict est un nombre, une couleur est pour l'œil
Le shader écrit ses verdicts avant toute exposition, dans une image que rien n'affiche. Aucune mesure ne lit une couleur (E-27).

### 97. Le bord du disque se souvient de ce qu'on lui a demandé
Il suit la dernière orbite stable par défaut. Réglé à la main, il garde la valeur demandée ; si la rotation la rend impossible, la limite s'applique, l'application le dit, et la demande revient dès qu'elle redevient possible.

### 98. Pas de cercle pour ce qui n'est plus rond
Avec rotation, ni l'horizon ni la région photonique n'ont de cercle : seul le bord calculé de l'ombre est tracé. L'ombre a une largeur et une hauteur, pas un diamètre. Ce qui n'a pas de définition est écrit « dépend de la chute », sans nombre.

### 99. Partager Doppler et gravitation est une convention, et elle est dite
La gravitation est le ralentissement d'un observateur sans moment cinétique placé là où est le gaz. Tout le reste est l'effet Doppler, entraînement compris. À rotation nulle, c'est le partage d'avant. Seul le produit se mesure.

### 100. L'interprétation AETHER est le traitement par défaut
Choix du fondateur. Les trois traitements partagent les mêmes calculs et les mêmes valeurs ; le choix est une préférence gardée dans le navigateur.

### 101. Les références du moteur de Kerr sont validées
29 vues, acceptées par le fondateur le 25 décembre 2026, à côté des 19 du premier moteur, qui restent. 48 en tout. Aucune ne se met à jour pour faire passer un test : il faut une anomalie démontrée, un avant et un après, et son accord.

### 102. Tolérance de 5 %, surveillance dès 3 %
Choix confirmé par le fondateur. Un pixel est complet, partiel ou inconnu, et ces trois comptes ne se confondent jamais. Dès 3 % de lumière sans réponse, le diagnostic le signale.

### 103. Une mesure porte son état avec elle
Une image de référence est faite de rayons. L'état de chacun est écrit dans la même sortie que sa lumière, par le même dessin. Vérifier un autre dessin, même identique en principe, ne prouve rien sur celui que l'on mesure.

### 104. Une seule chose change à la fois
La convergence de la grille se mesure à pas constant, celle du pas à grille constante. Deux séries comparées le sont au même instant, et cet instant est relu dans les réglages de chaque dessin, pas supposé.

### 105. Un nombre d'entrée est un nombre
Les types promettent, l'exécution vérifie : ni `null`, ni texte, ni objet ne devient un nombre en silence. Le contrôle est aux deux portes, lieu et photon, et ne coûte rien par pas de rayon.

### 106. Orbite caméra, rotation du trou noir
Deux gestes, deux noms, dans les deux langues. Sur les téléphones de 400 pixels ou moins, « Caméra » seul.

### 107. D.3.1 est validée, avec une limite acceptée
Le fondateur valide D.3.1 le 25 décembre 2026, après contre-expertise de ChatGPT. L'écart de 2,78 % au contact, à −0,998, est accepté provisoirement et suivi (E-29). Le lissage reste une seule règle pour toutes les rotations.

### 108. Comparer ne touche à aucun réglage
La rotation nulle est *montrée à la place* de celle qui est choisie : le réglage n'est ni changé, ni sauvegardé, ni remis. Il n'y a donc rien à restaurer, ni à mal restaurer. Tout ce qui se mesure passe déjà par la rotation dessinée ; la comparaison n'est qu'une raison de plus pour qu'elle diffère de celle du curseur.

### 109. Une seule commande pour comparer
Maintenue, elle montre tant qu'elle est maintenue. Touchée, cliquée ou activée au clavier, elle garde la comparaison jusqu'à ce qu'on la rende. Ni rideau, ni double image : un seul rendu, pour le coût d'une image. Le temps du disque et l'orbite automatique attendent ; la musique, non.

### 110. L'exposition s'adapte pendant la comparaison, et c'est dit
Avec le traitement Photographique, garder l'exposition de l'image en rotation rendrait l'autre presque blanche : jusqu'à 4,3 diaphragmes d'écart, mesurés. Chaque image a donc la sienne, et l'interface précise qu'une image plus claire n'est pas un effet de la rotation. Scientifique garde la même exposition.

### 111. L'espace entraîné est un schéma, hors de la scène
Des points posés dans la scène passeraient par la lentille : leur mouvement mêlerait l'entraînement et la déviation de la lumière, et on les prendrait pour de la matière. Le schéma est à part, vu depuis l'axe, annoncé comme tel. Il montre ω(r) d'observateurs sans moment cinétique, sans amplification.

### 112. Six questions, six expériences
Chaque question sur la rotation règle la scène en un geste et rend tout ensuite, réglages et vue. Trois enrichissent des articles existants, trois en ouvrent un nouveau. « Qu'est-ce qu'une orbite stable ? » et « Pourquoi un côté est-il plus lumineux ? », prévues aussi, étaient déjà traitées : la première est complétée là où elle se posait.
