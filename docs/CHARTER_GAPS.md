# Écarts avec la charte

Suivi permanent des écarts entre le projet et [AETHER_CHARTER.md](../AETHER_CHARTER.md) (v1.1, validée le 22 décembre 2026). Tenu par l'assistant de développement. **Ce n'est ni un avis juridique, ni une expertise scientifique, ni une déclaration de conformité.**

**Statuts** : Ouvert ; En cours ; Corrigé et vérifié ; Corrigé, vérification complémentaire nécessaire ; Reporté ; Bloqué ; Non applicable, avec justification. Un identifiant ne change jamais, et un écart résolu reste ici. Les seize premiers gardent leur numéro d'origine.

## Vue d'ensemble

| Id | Articles | Écart | Priorité | Cible | Statut |
| --- | --- | --- | --- | --- | --- |
| E-01 | 13 | Avis de licence absents du build | Haute | 0.2.3 | Corrigé et vérifié |
| E-02 | 13 | Newsreader non créditée | Haute | 0.2.3 | Corrigé et vérifié |
| E-03 | 13 | Portée de CC BY-SA 4.0 sur les captures | Haute | Avant publication | Bloqué |
| E-04 | 07 | Open Knowledge absente | Haute | 0.2.3 | Corrigé, vérification complémentaire nécessaire |
| E-05 | 07 | Corrections scientifiques dispersées | Moyenne | 0.2.3 | Corrigé et vérifié |
| E-06 | 05, 07 | Sources non ouvertes, aucune relecture spécialisée | Haute | 0.2.3, puis relecture | En cours |
| E-07 | 08, 15 | Préférences non réinitialisables | Moyenne | 0.2.3 | Corrigé et vérifié |
| E-08 | 15 | Stockage local non documenté | Moyenne | 0.2.3 | Corrigé et vérifié |
| E-09 | 14 | Aucune mention légale | Haute | Avant publication | Bloqué |
| E-10 | 16 | Aucun moyen de signaler une erreur | Moyenne | 0.2.3 | Corrigé, vérification complémentaire nécessaire |
| E-11 | 19 | Aucune liste avant publication | Moyenne | 0.2.3 | Corrigé et vérifié |
| E-12 | 09 | Accessibilité non auditée | Haute | 0.2.3, puis essais humains | En cours |
| E-13 | 11 | Aucune mesure sur du vrai matériel | Haute | Juste avant le déploiement | Reporté |
| E-14 | 12 | Pas d'intégration continue | Moyenne | 0.2.4 | Corrigé et vérifié |
| E-15 | 04 | Ambiance sonore provisoire, aucun son d'interaction | Moyenne | 0.2.4 RESONANCE | Corrigé et vérifié |
| E-16 | 04 | Vitesse de contemplation fixe | Moyenne | 0.2.4 RESONANCE | Corrigé et vérifié |
| E-17 | 05 | Température du disque 23 % trop haute, bord interne à 3 r_s | Haute | 0.3.0 SINGULARITY II | Corrigé et vérifié |
| E-18 | 13 | Contenus produits avec une IA : statut et information du public | Moyenne | Avant publication | Bloqué |
| E-19 | 13, 14 | Disponibilité du nom AETHER non établie | Haute | Avant publication | Bloqué |
| E-20 | 13 | Musique : ressemblance avec une œuvre existante non vérifiée | Haute | Avant publication | Ouvert |
| E-21 | 07 | Open Knowledge dit le son « coupé par défaut » | Basse | 0.3.0, phase B | Corrigé et vérifié |
| E-22 | 05 | Bord de l'ombre imprécis tout contre l'horizon, sans avertissement | Basse | 0.3.0, phase C.2.1 | Corrigé et vérifié |
| E-23 | 05 | Moteur de Kerr : une position mesurée pour un trou noir, acceptée pour un autre | Moyenne | 0.3.0, phase D.1 | Corrigé et vérifié |
| E-24 | 05 | Moteur de Kerr : rayon, hauteur et direction qui ne décrivent pas le même lieu, valeurs non finies | Moyenne | 0.3.0, RESONANCE 0, consolidé en D.3 et D.3.1 | Corrigé et vérifié |
| E-25 | 19 | Le dépôt GitHub est public | Haute | Décision du fondateur | Bloqué |
| E-26 | 13 | Compositions Suno : droits non vérifiés | Haute | Avant toute diffusion | Bloqué |
| E-27 | 05 | Pixels sans réponse comptés d'après leur couleur : compte faux dès que l'exposition change | Moyenne | 0.3.0, phase D.3, généralisé en D.3.1 | Corrigé et vérifié |
| E-28 | 05, 16 | Rapport D.3 : quatre affirmations plus fortes que leurs données | Moyenne | 0.3.0, phase D.3.1 | Corrigé et vérifié |
| E-29 | 05, 11 | Moteur de Kerr : bord de l'ombre moins fin au plus près, à −0,998 et 2 r_s | Basse | Optimisation graphique à venir | Reporté |

## Détail

### E-01. Avis de licence absents du build

- **Preuve** : `THIRD_PARTY_NOTICES`, écrit par le build à partir des 21 paquets réellement livrés, et livré avec lui. Le build échoue s'il manque un avis. Tests unitaires et scénario.
- **Reste** : rien. Découverte en chemin : les polices de KaTeX sont sous OFL et non MIT ; leur texte est livré.

### E-02. Newsreader non créditée

- **Preuve** : crédits de l'application, avec un test qui exige les quatre familles de polices et le catalogue d'étoiles.

### E-03. Portée de CC BY-SA 4.0 sur les captures

- **Établi** : `stars.txt` est une adaptation, annoncée sous la même licence, avec ses modifications.
- **Reste** : un juriste doit dire si les images qui montrent ce ciel le sont aussi. Analyse et solutions de repli dans [LICENSES.md](LICENSES.md).

### E-04. Open Knowledge absente

- **Preuve** : six salles, recherche, filtre, fiches, liens dans les deux sens, français et anglais. Aucune ressource graphique créée (testé).
- **Validée par le fondateur** le 22 décembre 2026.
- **Reste** : l'avis de vrais visiteurs.

### E-05. Corrections scientifiques dispersées

- **Preuve** : `src/data/corrections.ts`, huit fiches, affichées dans l'application. L'historique antérieur à la v0.2.1 n'a pas été reconstitué.

### E-06. Sources non ouvertes, aucune relecture spécialisée

- **Preuve** : huit des dix documents restants ont été ouverts. 48 sources : 40 vérifiées, 3 partielles, 5 citées sans avoir été consultées. *Rectifié en phase B.1 : ces cinq-là étaient dites « par extraits », alors que rien d'elles n'avait été lu.*
- **Reste** : Hawking 1975, dont le site refuse la lecture automatique ; la page de l'UAI, introuvable ; Kerr 1963, Carter 1968 et Novikov-Thorne 1973, sans copie légale accessible d'ici ; et surtout **la relecture d'un astrophysicien**.

### E-07. Préférences non réinitialisables

- **Preuve** : Paramètres, avec confirmation. N'efface que les deux entrées d'AETHER. Testé en français et en anglais.

### E-08. Stockage local non documenté

- **Preuve** : [PRIVACY.md](PRIVACY.md), Open Knowledge, et un relevé pendant l'exécution.

### E-09. Aucune mention légale

- **Fait** : textes provisoires et liste de neuf informations à fournir, dans [LEGAL.md](LEGAL.md).
- **État** : ces textes **ne sont pas intégrés à l'application**. Leur version définitive est un prérequis de publication.
- **Bloqué par** : l'identité de l'éditeur et l'hébergeur, que seul le fondateur connaît, puis une relecture juridique.

### E-10. Aucun moyen de signaler une erreur

- **Preuve** : signalement préparé dans la page, à copier ou à enregistrer. Il dit qu'il n'est pas envoyé.
- **Reste** : une adresse pour le recevoir.

### E-11. Aucune liste avant publication

- **Preuve** : [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md).

### E-12. Accessibilité non auditée

- **Preuve** : axe-core sur quatorze états à chaque passage, un défaut corrigé, [ACCESSIBILITY.md](ACCESSIBILITY.md).
- **Reste** : lecteurs d'écran et personnes concernées. Aucune conformité revendiquée.

### E-13. Aucune mesure sur du vrai matériel

- **Fait** : protocole et outil, [PERFORMANCE.md](PERFORMANCE.md).
- **Reporté par décision du fondateur, 24 décembre 2026** : tous ses essais matériels se font juste avant le déploiement, avec la liste unique de [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). Ils ne conditionnent plus la phase D.
- **Ce qui ne change pas** : 60 images par seconde en 3440 × 1440 sur la RTX reste une condition de publication, et aucun chiffre logiciel ne passe pour une mesure de carte.

### E-14. Pas d'intégration continue

- **Preuve** : `.github/workflows/quality.yml`.
- **Preuve d'exécution** : réussie le 22 décembre 2026 sur `resonance-v0.2.4` (commit `696846b`), 49 scénarios sur 49.
- **Histoire** : 19 échecs sur 39 à la première exécution, puis 5, 2, 3 et 0. Aucun ne venait de l'application. Les machines de GitHub n'ont pas de carte graphique et leur vitesse varie du simple au double.

| Cause | Échecs de la première exécution | Correction |
| --- | --- | --- |
| Trois scènes calculées de front : captures et rechargements sans fin | 10 | Un scénario à la fois, en trois lots ; image lue dans le canevas |
| Temps de la scène : un dixième de seconde au plus par image, donc un vol de 5 s en prend 50 à une image par seconde | 5 | La patience se compte en temps de la scène |
| Interface mesurée encore en mouvement | 3 | Attendre le repos, image par image |
| Un texte présent deux fois pendant un fondu | 1 | Désigner le bon élément |

- **Aucun test retiré ni affaibli.** `E2E_FRAME_MS=1000 npm run test:e2e` reproduit une machine lente sur n'importe quel ordinateur.
- Configuration corrigée portée sur `main` avec RESONANCE.

### E-15. Ambiance sonore provisoire, aucun son d'interaction

- **Fait** : une composition originale, deux ambiances, huit sons d'interaction, joués par des instruments enregistrés aux droits vérifiés. Volumes indépendants, silence immédiat, rien d'imposé. Voir [AUDIO.md](AUDIO.md).
- **Preuve** : tests sur le signal produit, niveaux mesurés, production refaite à l'identique.
- **Première écoute du fondateur, 22 décembre 2026** : la musique est appréciée ; il lui manquait de la douceur. Une variation plus douce a été écrite.
- **Clos le 22 décembre 2026 par la validation artistique du fondateur** : variation douce, ambiances, sons d'interaction, confort d'écoute prolongée, immersion au lancement, cohérence audiovisuelle.
- **Ce que cette clôture ne couvre pas** : les droits et la ressemblance (E-18, E-20), et les appareils non essayés (E-13).

### E-16. Vitesse de contemplation fixe

- **Preuve** : réglage de 0,25× à 2×, gardé, réinitialisable, progressif. Jamais plus de 3 degrés par seconde ; sans mouvement, il change la durée des vues. Ni la physique ni la musique n'en dépendent. Tests unitaires et deux scénarios.

### E-17. Température du disque 23 % trop haute (nouveau)

- **Constat** : à débit égal et bord interne à 3 r_s, le profil newtonien donne une température maximale 23 % plus haute que la solution relativiste, et la place à 4,1 r_s au lieu de 4,8. L'écart dépend de ces conditions.
- **Décision du fondateur, 22 décembre 2026** : traiter ensemble le profil relativiste et le rendement énergétique dans SINGULARITY II (v0.3.0), sous réserve de validation scientifique et technique. Rien n'est implémenté.
- **Fait** : préparation complète dans [DISK_PROFILE.md](DISK_PROFILE.md) ; écart écrit dans l'Atlas et dans la fiche du modèle.
- **Reste** : la réalisation, les tests, les images avant et après, et leur validation. **L'écart reste ouvert jusque-là.**
- **22 décembre 2026** : les trois écarts (+23 %, +12 %, −17 %) sont recalculés de façon indépendante par ChatGPT, et retrouvés à l'identique. La phase B de SINGULARITY II fournit les orbites nécessaires. **Toujours ouvert** : la correction appartient à la phase C.
- **24 décembre 2026, phase C.1** : le disque relativiste est écrit et testé, sans être branché. Les trois écarts sont retrouvés avec le code de l'application, et leurs deux causes séparées : profil trop chaud, débit calculé avec un rendement fixe. Détail dans [ACCRETION.md](singularity-ii/ACCRETION.md). **Toujours ouvert** : la fermeture dépend de l'intégration visuelle (C.2) et de la validation du fondateur.
- **24 décembre 2026, phase C.2** : profil et rendement corrigés ensemble, dans l'image, les nombres, les formules et les textes. Les huit comparaisons sont prêtes. **Toujours ouvert** : il manque la validation des images par le fondateur.
- **24 décembre 2026, phase C.2.1** : revue technique favorable de ChatGPT. Le nouveau profil est le candidat principal, et le rendu est gelé. **Toujours ouvert** jusqu'à la décision du fondateur.
- **Fermé le 24 décembre 2026.** Benjamin valide définitivement le profil relativiste, les huit configurations, l'exposition, les hautes lumières et la douceur du bord interne. Les 19 références visuelles sont remplacées ; les anciennes sont gardées (`research/reference/phase-a.json`). Les images d'Explorer sont refaites. **`main` porte encore l'ancien profil** : la branche n'est pas fusionnée.

### E-18. Contenus produits avec une IA (nouveau)

- **Fait** : dit dans Open Knowledge et dans [ASSETS.md](ASSETS.md).
- **Reste** : avis juridique sur les droits et sur l'information due au public.

### E-19. Disponibilité du nom AETHER (nouveau)

- **Constat** : au moins deux enregistrements américains signalés par des sites tiers. Registres officiels non consultables ici.
- **Reste** : une recherche officielle d'antériorités, **obligatoire avant le lancement**, par un professionnel. Aucun changement de nom, dépôt ni achat n'est autorisé.

### E-20. Ressemblance de la musique avec une œuvre existante (nouveau)

- **Mise à jour, 24 décembre 2026** : l'écart porte maintenant sur AETHER et GENESIS, générés avec Suno. « Beyond the Horizon » est archivée.
- **Constat** : la partition a été écrite sans copier d'œuvre, avec une assistance par IA. Aucune recherche de ressemblance n'a pu être faite.
- **La validation artistique du fondateur ne tranche pas cette question.** Il n'a signalé aucune ressemblance, et ne l'a pas exclue.
- **Reste** : l'oreille d'un musicien, avant publication. Une ressemblance trouvée impose une réécriture. Le statut juridique d'une musique écrite avec une IA relève d'E-18.

### E-21. Open Knowledge dit le son « coupé par défaut »

- **Constat** : la fiche « Musique et ambiances » (`src/knowledge/models.ts`) porte encore « Coupés par défaut ». C'est faux depuis la v0.2.4 : le son commence à l'entrée, annoncé et refusable. Le reste de l'application le dit correctement.
- **Corrigé en phase B**, dans les deux langues, après relecture du code du son et des scénarios de RESONANCE : départ au geste d'entrée, annonce, entrée en silence retenue, page rechargée muette. Un test unitaire et un scénario empêchent le retour de l'ancienne phrase.

### E-22. Bord de l'ombre imprécis tout contre l'horizon

- **Constat**, seconde revue de ChatGPT, reproduit le 24 décembre 2026 : `shadowEdge` répond 0,785 rad au lieu de 2,6 × 10⁻⁷ pour un observateur à 10⁻¹⁴ rayon d'horizon au-dessus de lui.
- **Domaine** : l'erreur relative dépasse un millième à partir de 3 × 10⁻¹⁰ au-dessus de l'horizon à spin ±0,998, et de 3 × 10⁻¹² à spin nul. Elle grandit ensuite, et **la fonction ne le signale pas**.
- **Causes** : r² − 2r + a² perd ses chiffres près de l'horizon ; puis une réponse « indécidable » est prise pour une position précise du bord.
- **Gravité** : basse. Rien n'utilise cette fonction dans l'application, et la caméra ne descend pas sous 2 r_s. À cette distance et au-delà, 12 600 directions contrôlées, aucune en défaut. **La précision n'est en revanche pas garantie pour tout observateur hors de l'horizon**, et les documents ne le disent plus.
- **Solutions envisagées**, de la plus simple à la plus complète : refuser un observateur trop proche, à une distance écrite ; donner la distance à l'horizon elle-même, et calculer Δ = (r − r₊)(r − r₋) sans soustraction ; rendre un encadrement au lieu d'un point quand le verdict est indécidable ; remplacer la dichotomie par l'équation 48 de Perlick et Tsupko. Proposition : les deux premières.
- **Corrigé en C.2.1**, avec les trois premières. `placeAbove` donne la hauteur elle-même ; Δ = h (h + 2√(1 − a²)) ; `shadowEdge` rend un encadrement, et une valeur seulement s'il est plus étroit qu'un millionième. Une troisième cause est apparue : la recherche se faisait près de π, où une petite fenêtre de ciel perd ses chiffres. Elle se fait maintenant à partir de la direction opposée.
- **Preuve** : 7 152 bords, sept spins, trois observateurs, de 120 GM/c² à 10⁻⁸⁰ rayon d'horizon, face aux orbites sphériques calculées en 240 chiffres. **La valeur exacte est toujours dans l'encadrement.** Hauteur donnée : toujours un résultat, juste à 3 × 10⁻¹⁴. Rayon seul, avec rotation, à moins de 10⁻⁸ rayon d'horizon : « indéterminé », avec ses bornes. Les contre-exemples de ChatGPT sont des tests permanents (`kerr-horizon.test.ts`).
- **Domaine numérique** : 10⁻⁸⁰ GM/c² au moins au-dessus de l'horizon, la profondeur contrôlée. En dessous, une erreur. Pour Sagittarius A*, c'est 10⁻⁷⁰ m, bien sous la longueur de Planck.
- **Fermeture confirmée par le fondateur le 24 décembre 2026, dans ce périmètre.** ChatGPT a refait 2 000 contrôles à spin nul, sans valeur hors des bornes. Le contre-exemple qu'il a trouvé ensuite est d'une autre nature : E-23.

### E-23. Une position mesurée pour un trou noir, acceptée pour un autre

- **Constat**, revue de C.2.1 par ChatGPT, reproduit à l'identique : `placeAbove(0,1 ; 0,998)` puis `observe('zamo', …, 0)` donne un observateur à 1,163 GM/c², sous un horizon à 2, et une ombre « localisée » à 2,719 rad.
- **Diagnostic confirmé.** Une hauteur n'a de sens qu'avec le trou noir au-dessus duquel elle est mesurée. Elle voyageait seule. **Distinct d'E-22** : aucun arrondi en cause.
- **Cinq autres chemins trouvés** : le sens inverse ; un observateur repris comme position pour un autre spin ; `principalObserver` ; un photon confié à `verdict`, `trace` ou `lookOf` avec un autre spin ; et le plus grave, **une conversion qui remettait l'incertitude à zéro** : un bord « indéterminé » devenait « localisé ».
- **Corrigé par l'architecture.** La hauteur, son spin et son incertitude forment un seul objet, qui ne se remplace pas par morceaux. Une position d'un autre spin est refusée, et non convertie : près d'un horizon, la conversion n'aurait aucun chiffre. Le photon porte son spin ; `verdict` et `trace` n'en demandent plus.
- **Preuve** : `kerr-spin.test.ts`, 42 paires de spins, trois repères, chaînes de conversions, hauteurs jusqu'à 10⁻⁴³. Les hauteurs infimes restent exactes.
- **Gravité** : moyenne. Rien n'était visible, mais le curseur de rotation à venir y serait tombé.
- **Reste possible** : un programme qui fabriquerait un observateur à la main, en changeant un seul champ. TypeScript ne l'interdit pas.

### E-24. Un lieu dont les nombres ne vont pas ensemble

- **Constat**, revue de D.1 par ChatGPT, reproduit : `{ ...placeAbove(0,1 ; 0 ; 1), r: 1,5 }` donne un observateur à 1,5 GM/c², sous un horizon à 2, et une ombre « localisée ». `placeAbove(Infinity, 0, 1)` donne un observateur à l'infini.
- **Portée** : quinze autres chemins essayés, dix acceptés à tort. Le plus grave : **un photon dont une constante n'est pas un nombre recevait un verdict certain, « capturé »**, car toute comparaison avec NaN est fausse. Un observateur copié puis modifié donnait aussi des valeurs `NaN` au shader.
- **Rien n'était visible** : l'application ne crée ses observateurs que par `placeInScene`.
- **Corrigé.** Le rayon et la hauteur nomment deux fois le même lieu : ils doivent s'accorder à l'arrondi d'une somme près. Ce contrôle, avec celui du spin, de la direction et de la vitesse, est au seul passage entre un observateur et la métrique, shader compris. Il coûte quelques additions par photon, **rien par pas de rayon**. Les champs sont en lecture seule. `verdict` refuse ce qui n'est pas fini.
- **Préservé** : les hauteurs infimes, même quand le rayon se confond avec l'horizon, car on compare la somme et non la différence ; et les incertitudes.
- **Preuve** : `kerr-coherence.test.ts`, 5 tests, 6 216 lieux valides acceptés ; `research/kerr/d/incoherent.mjs`, avant et après.
- **Consolidé en D.3, 25 décembre 2026.** Deux cas de plus signalés par ChatGPT, reproduits, puis refusés : un rayon juste sous l'horizon, 1,9999999999999998 pour un horizon à 2, avec une hauteur infime ; et une hauteur dont l'incertitude est infinie. La tolérance d'arrondi était symétrique : elle laissait passer le mauvais côté de l'horizon. Le rayon doit maintenant être au moins celui de l'horizon, et l'incertitude finie et positive.
- **Élargi en D.3.1.** ChatGPT signale `blur: null`, `blur: "0"` et un sinus négatif. Reproduits. La cause est commune : JavaScript convertit sans le dire, `null >= 0` est vrai. **Sur 124 entrées essayées, 73 passaient, dont 4 seulement étaient légitimes.** Lieu, hauteur, observateur, vitesse, ligne de visée et photon n'acceptent plus que des nombres finis, sans conversion. Le sinus est positif ou nul, la vitesse est celle du référentiel annoncé, et la direction est contrôlée même quand seul le rayon est donné, ce qui manquait.
- **Preuve** : `kerr-coherence.test.ts`, dix déguisements d'un nombre sur chaque champ, sept rotations, trois référentiels ; `research/kerr/d31/loose.mjs`, avant et après.
- **Reste possible, exactement ceci** : quand la hauteur est plus petite que l'arrondi du rayon, soit environ 2 × 10⁻¹⁶ fois celui-ci, deux hauteurs infimes donnent le même rayon. Remplacer l'une par l'autre à la main n'est pas décelable. La hauteur fait alors foi, avec son incertitude ; le rayon égal à l'horizon après arrondi est accepté, et c'est voulu.

### E-25. Le dépôt GitHub est public

- **Constat, 24 décembre 2026** : `github.com/benjamincharpenel/aether` s'ouvre sans compte. Les documents du projet le disaient privé, et le fondateur le croyait vu par deux personnes.
- **Conséquence** : code, charte et documents sont lisibles par tous. Aucune licence n'est choisie, donc aucun droit de réutilisation n'est donné. Aucun secret n'y a été trouvé.
- **Reste** : la décision du fondateur, dans les réglages du dépôt. Aucun assistant ne la prend à sa place.

### E-26. Droits des compositions Suno

- **Constat** : la formule d'abonnement au moment de la génération et les conditions applicables ne sont pas connues du projet.
- **Décision du fondateur, 24 décembre 2026** : il déclare avoir créé ces morceaux, et les place dans le dépôt en le sachant public.
- **Protection** : les morceaux restent hors de tout build ordinaire. Un morceau interdit est reconnu à son contenu et arrête le build.
- **Reste** : la vérification par le fondateur et ChatGPT. L'approbation artistique n'en tient pas lieu.

### E-27. Un compte tiré d'une couleur

- **Constat**, revue de D.2 par ChatGPT, reproduit. Le shader peignait un pixel sans réponse en magenta, soit (4 ; 0 ; 4), *puis* multipliait l'image par l'exposition. Le compteur cherchait exactement (4 ; 0 ; 4). Avec un calcul volontairement écourté : 175 577 pixels sans réponse sur 198 144, comptés 175 577 à l'exposition 1, et **zéro à 0,25, 0,5, 2, 5,5 et 16**.
- **Portée** : les images du traitement photographique, soit 31 des 103 millions de pixels annoncés en D.2. « Aucun pixel magenta sur 103 millions » n'était pas établi. Les deux autres indicateurs, ambre et rouge, se lisaient aussi dans les couleurs ; ils n'ont été comptés qu'à l'exposition 1.
- **Corrigé par l'architecture.** Le shader écrit ses verdicts en nombres, avant toute exposition, dans une image à part que rien n'affiche. Les mesures ne lisent plus aucune couleur. Le magenta reste, pour l'œil seulement, et ne dépend plus de l'exposition.
- **Preuve** : `research/kerr/d3/counter.mjs`, avant et après, sept expositions ; `kerr-shader.test.ts` refuse qu'une exposition précède les verdicts, ou qu'un script de mesure relise une couleur. Toutes les mesures de D.2 sont refaites : [KERR_D3.md](singularity-ii/KERR_D3.md).
- **Généralisé en D.3.1.** `converge.mjs`, écrit après cette correction, cherchait encore le magenta. Le shader a maintenant une sortie de mesure : la lumière et l'état *des mêmes rayons*, dans le même dessin. Les références suréchantillonnées s'en servent à chaque décalage. Un test lit tous les scripts de `research` et refuse qu'un état soit lu dans une couleur, sauf dans celui qui démontre le défaut.
- **Gravité** : moyenne. L'image était juste ; c'est l'affirmation à son sujet qui ne reposait sur rien.

### E-28. Quatre affirmations plus fortes que leurs données

- **Constat**, contre-expertise de D.3 par ChatGPT, le 25 décembre 2026. (1) « Le moteur suit l'image idéale à un demi-point près » : les données du rapport donnaient jusqu'à 2,7 points. (2) « 1 024 images suffisent, erreur de 0,03 % » : les deux références comparées avaient la même grille, et l'erreur mesurée était celle du pas. **Trouvé en les vérifiant** : (3) les séries de scintillement n'étaient pas synchronisées ; (4) « courbure coupée, droite à moins d'un centième de pixel » n'avait jamais été mesuré : 0,06 au pire.
- **Conséquence** : aucune sur l'image. Le moteur est inchangé. Mais un rapport doit résister à la relecture de ses propres chiffres.
- **Corrigé** : mesures refaites séparément, conclusions réécrites, passages rectifiés dans KERR_D3. Les phrases du nouveau rapport qui portent un nombre sont produites à partir des données : `research/kerr/d31/report.mjs`.

### E-29. Bord de l'ombre moins fin au plus près

- **Constat**, D.3.1. Au contact, à 2 r_s dans le plan du disque et à la rotation −0,998, le moteur s'écarte de sa référence de **2,78 %** au bord de l'ombre, en écart quadratique moyen sur l'échelle d'éclat. À +0,998 : 2,38 %. Dans les dix-huit autres vues mesurées : 1,15 % au plus.
- **Ce que vaut la référence là** : son incertitude est *estimée* à 0,2 %, et pourrait approcher 0,4 %. Ce n'est pas une borne démontrée. À confirmer par des grilles indépendantes.
- **Décision du fondateur, 25 décembre 2026** : accepté provisoirement. À reprendre avec une future optimisation graphique, qui changerait des références validées. Le lissage reste une règle uniforme, y compris à +0,998 de face où un seul rayon ferait mieux : l'image reste continue quand la rotation change.
- **Gravité** : basse. C'est la vue la plus extrême que l'application permette, et un seul rayon par pixel y ferait 10,7 %.

## Les vingt articles

« Aucun écart relevé » veut dire : rien trouvé dans le code, les tests ou les documents. Ce n'est pas une certification.

| Article | État |
| --- | --- |
| 01, 02, 03, 06, 10, 17, 18, 20 | Aucun écart relevé |
| 04 Immersion | E-15 et E-16 corrigés et vérifiés |
| 05 Rigueur scientifique | E-06 en cours ; E-17, E-22 à E-24, E-27 et E-28 corrigés ; E-29 reporté |
| 07 Transparence | E-04 et E-05 corrigés, E-06 en cours, E-21 corrigé |
| 08 Ergonomie | E-07 corrigé |
| 09 Accessibilité | E-12 en cours |
| 11 Performances | E-13 reporté juste avant le déploiement |
| 12 Qualité | E-14 corrigé et vérifié |
| 13 Propriété intellectuelle | E-01 et E-02 corrigés ; E-03, E-18 et E-19 bloqués ; E-20 ouvert ; E-26 bloqué |
| 14 Conformité juridique | E-09 et E-19 bloqués |
| 15 Confidentialité | E-07 et E-08 corrigés |
| 16 Intégrité | E-10 corrigé, sans adresse de réception ; E-28 corrigé |
| 19 Publication | E-11 corrigé ; E-25 bloqué ; AETHER n'est pas prêt à être publié |

Aucune contradiction relevée entre la charte et les règles du dépôt.
