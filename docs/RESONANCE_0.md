# RESONANCE 0 : première intégration musicale et consolidation de D.1

> 24 décembre 2026. Branche `singularity-ii-v0.3.0`, à la suite de `33281ce` (D.1). **v0.3.0-dev.8.** Mesures dans Chromium, en rendu logiciel. **Aucune écoute humaine de l'application.**

## 1. En bref

- **Les deux morceaux sont intégrés et décodés pour de vrai** par un navigateur, dans l'application : AETHER, GENESIS, puis AETHER.
- **Ils sont dans le dépôt GitHub, qui est public**, par décision du fondateur, informé de cette visibilité. Il déclare les avoir créés.
- **Un build ordinaire ne peut pas les contenir.** L'ambiance prend leur place, et le panneau le dit.
- Les deux contre-exemples scientifiques sont confirmés et corrigés, avec dix autres trouvés en chemin : E-24.
- L'image de référence est identique au bit près.

| Fait | Statut |
| --- | --- |
| Lecture, transitions, panneau, préférences, erreurs | Développé, testé avec les vrais fichiers |
| Beauté, niveau ressenti, qualité des transitions à l'oreille | **Non vérifié** |
| Firefox, Safari, téléphones | **Non essayé** |
| Droits des morceaux | **Non vérifiés** |

## 2. Les deux fichiers, la playlist, le mixage

Tout est dans [AUDIO.md](AUDIO.md), repris intégralement dans la partie 2 du dossier de revue : analyse, niveaux, courbes, règles.

## 3. Droits et exclusion

| Information | AETHER | GENESIS |
| --- | --- | --- |
| Provenance | Suno, lu dans le fichier | Suno, lu dans le fichier |
| Date lue dans le fichier | 2026-12-24, 17:47:50 UTC | 2026-12-24, 17:53:01 UTC |
| Identifiant | `684ee1fc-8df1-4b03-bd77-dbce51e47e2d` | `b274869f-f42d-4ccb-93e6-6bbcbe9b0f94` |
| Formule Suno à la génération | **Inconnue** | **Inconnue** |
| Droits vérifiés | **Non** | **Non** |
| Autorisation de diffusion dans l'application | **Aucune** | **Aucune** |
| Présence dans le dépôt | Décision du fondateur, 24 décembre 2026 | Idem |

On ne sait pas si la date est celle de la génération ou du téléchargement.

**L'exclusion ne repose sur la mémoire de personne.** Deux conditions sont exigées pour entrer dans un build ordinaire : droits confirmés, et diffusion autorisée. Si un morceau interdit entrait par un autre chemin, le build le reconnaîtrait à son contenu et s'arrêterait. Un build privé va dans un autre dossier, se déclare tel dans l'application, et refuse de se faire sur un service d'intégration ou pour un aperçu.

## 4. E-24 : ce qui était accepté

19 cas, avant et après, dans `research/kerr/d/incoherent.mjs` :

| Cas | Avant | Maintenant |
| --- | --- | --- |
| Rayon remplacé, sous l'horizon (contre-exemple 1) | Accepté | Refusé |
| Le même, par `principalObserver` | Accepté | Refusé |
| Rayon remplacé, hors de l'horizon ; modifié sur place ; hauteur remplacée | Accepté | Refusé |
| Hauteur infinie (contre-exemple 2) ; rayon infini | Accepté | Refusé |
| Observateur copié, spin remplacé, puis un photon | Accepté, constantes fausses | Refusé |
| Observateur copié, rayon remplacé, vers le shader | Accepté, `NaN` | Refusé |
| cos θ = 2 ; azimut `NaN` | Accepté | Refusé |
| **Photon dont une constante est `NaN`** | **Verdict certain : « capturé »** | Refusé |
| Hauteur de 10⁻⁶⁰, rayon confondu avec l'horizon | Accepté | **Accepté, exact** |
| Incertitude à travers les conversions | Gardée | **Gardée** |

**Principe** : le contrôle est au seul passage d'un observateur vers la métrique. On compare la somme horizon + hauteur au rayon, jamais la différence, qui n'a plus de chiffres près de l'horizon. Mes propres tests ont trouvé un défaut dans ma première correction : un rayon infini y passait encore, l'infini étant toujours « assez proche » de l'infini.

## 5. Tests

| Contrôle | Résultat |
| --- | --- |
| Types, ESLint, build, avis de licence, vulnérabilités | Corrects, 0 vulnérabilité, aucune dépendance ajoutée |
| Tests unitaires | **460 sur 460** ; 436 avant |
| Scénarios Chromium | **65 sur 65** ; 57 avant |
| Image de référence, 19 vues | 19 sur 19 identiques au bit près |
| GitHub Actions | **Non lancé** |

**Navigateur simulé** (`playlist.test.ts`, 18 tests) : ordre, dix morceaux, réseau lent, second lecteur refusé, clics rapides, pannes, ressources, exclusion. **Vrais fichiers décodés** (`tests/e2e/music.mjs`, 7 scénarios) : entrée, deux transitions mesurées, panneau, continuité à travers modes, langue, qualité et plein écran, fichier absent ou abîmé, page cachée, son suspendu, quatre tailles d'écran, accessibilité. Sans les fichiers, ces sept scénarios s'affichent « NOT RUN », jamais « pass ».

**Tests existants modifiés**, parce que le comportement demandé a changé :

- Son : la musique unique et son silence d'une minute n'existent plus. Un test de ce silence est supprimé, les autres attendent la playlist ou l'ambiance.
- Bouton du son : il ouvre le panneau, les scénarios passent par son interrupteur.
- Texte d'entrée d'un build sans musique : « l'ambiance et les sons ».
- Poids maximal des sons livrés : abaissé de 9,5 à 3,5 Mo. **Aucun seuil relâché.**

**Échecs rencontrés** :

1. Quand le dernier morceau lisible tombait en panne pendant un fondu avec lui-même, un lecteur continuait. Corrigé.
2. Après une panne complète puis le retour du réseau, la reprise se faisait sur GENESIS. Elle repart d'AETHER.
3. L'infobulle du bouton dépassait derrière le panneau. Corrigée.

## 6. Coût

| | v0.3.0-dev.7 | dev.8 sans musique | dev.8 avec musique |
| --- | --- | --- | --- |
| Code au démarrage, compressé | 398,9 ko | 401,4 ko | 401,4 ko |
| Premier écran prêt, médiane de 3 | 2,97 s | 3,03 s | 3,01 s |
| Son téléchargé avant l'entrée | 0 | 0 | 0 |
| Son téléchargé 12 s après | 8,5 Mo | 5,3 Mo | **3,3 Mo** |
| Mémoire du navigateur, son actif | 627 Mo | 605 Mo | 601 Mo |

Écarts de temps dans le bruit de la mesure. Changer seize fois de morceau ajoute 88 Mo : c'est la réserve de Chromium, plafonnée, reproduite sans le code d'AETHER. Détail dans [AUDIO.md](AUDIO.md).

## 7. Choix faits

> **RESONANCE 0 validée par le fondateur le 24 décembre 2026**, avec ces choix. Il n'a pas transmis de notes d'écoute : la séance prévue avant le déploiement reste à faire. Cette validation ne porte pas sur les droits (E-26).

1. **L'ambiance s'efface sous la musique.** Le brief demandait de garder les effets ; les nappes n'en sont pas vraiment, et elles auraient modifié des morceaux approuvés seuls. Une ligne à changer si l'on préfère les superposer.
2. **Le bouton du son ouvre le panneau** au lieu de couper. Couper demande donc deux clics, ou la touche `S`.
3. **Page cachée : silence**, comme avant.
4. **La pause vaut pour la visite**, pas pour la suivante.
5. **Pas de lecture avant l'entrée**, même si un navigateur l'autorise.

## 8. Limites

- L'enchaînement n'a été entendu par personne. La tonalité est une estimation par calcul.
- Firefox et Safari : Opus dans MP4 à vérifier. En cas d'échec, une copie en AAC, l'original gardé.
- iPhone : un second lecteur peut être refusé. Le morceau suivant commence alors sans fondu.
- Codespaces : adresse et ports vérifiés ici en imitant GitHub, **pas dans un vrai Codespace**.

## 9. Questions pour ChatGPT

1. L'ambiance doit-elle rester absente sous la musique ?
2. Les fondus de 10 et 8 secondes conviennent-ils à ce que vous savez des fins d'AETHER et de GENESIS ?
3. Quelles conditions de Suno s'appliquent, et selon quelle formule ? C'est ce qui manque à E-26.
4. Le contrôle d'E-24 laisse un cas : remplacer une hauteur infime par une autre, tout contre l'horizon. Acceptable ?
5. Les huit prochains morceaux : viser aussi −14 LUFS, et une crête sous −1 dB ?
