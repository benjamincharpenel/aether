# Performances

**Aucune mesure sur une vraie carte graphique n'existe à ce jour.** L'objectif de 60 images par seconde en 3440 × 1440 sur la RTX du fondateur n'est ni atteint ni démenti. Décision du 24 décembre 2026 : ces mesures se font **juste avant le déploiement**, avec la liste unique de [RELEASE_CHECKLIST.md](RELEASE_CHECKLIST.md). Elles ne retiennent aucun développement, et restent une condition de publication.

## Mesures réalisées

### Comparaison entre versions, en rendu logiciel

| Conditions | |
| --- | --- |
| Machine | Conteneur Linux, processeur Intel Xeon à 2,3 GHz, 4 cœurs, 17 Go, **sans carte graphique** (SwiftShader) |
| Navigateur | Chromium 159, sans fenêtre |
| Fenêtre, qualité | 1280 × 720, Basse |
| Outil | `npm run measure -- --software --seconds 5`, 22 décembre 2026 |

| Vue | AURA v0.2.2, médiane par image | INTEGRITY v0.2.3 |
| --- | --- | --- |
| De face, 23 r_s | 333 ms | 333 ms |
| De près, 8 r_s | 650 ms | 650 ms |
| D'en haut, 30 r_s | 267 ms | 267 ms |
| De face, panneau ouvert | 317 ms | 317 ms |
| De face, panneau ouvert, verre dépoli | 333 ms | 333 ms |
| Chargement | 2,17 s | 2,17 s |
| Mémoire JavaScript | 17 Mo | 16 Mo |

**Lecture.** Les deux versions coûtent la même chose. Le calcul des rayons domine tout : ces durées ne disent rien d'une carte graphique, et l'écart de 16 ms avec le verre est celui d'une seule image d'écran.

### Son

Même machine, 22 décembre 2026, réglages d'origine.

| Mesure | Résultat |
| --- | --- |
| Entre le geste et le son | 0,4 seconde, fichiers servis en local |
| Processeur, tous les fils du son | 3,5 % d'un cœur |
| Mémoire du navigateur | 94 Mo de plus ; mémoire JavaScript inchangée |
| Image | Mêmes durées, son éteint ou allumé, sur cinq vues |
| Crête en sortie, début de la pièce | −21 décibels |
| Code ajouté | 11 ko compressés |

Le délai réel dépendra du réseau. **Aucune mesure sur téléphone ni sur machine modeste.**

### Endurance

Dix minutes de contemplation, caméra en mouvement, rendu logiciel, 480 × 270, qualité Basse, 22 décembre 2026.

| | Début | Après 1 min | Après 5 min | Après 10 min |
| --- | --- | --- | --- | --- |
| Ressources graphiques vivantes | 40 | 40 | 40 | 40 |
| Mémoire JavaScript | 16 Mo | 11 Mo | 12 Mo | 11 Mo |

**Aucune fuite visible sur dix minutes.** Cela ne remplace pas plusieurs heures sur un vrai écran. Les durées par image varient avec la vue, et d'autres tests tournaient au début : elles ne sont pas retenues.

Un premier essai a été écarté : la caméra ne bougeait pas et le compteur de ressources n'était pas installé.

Un scénario automatique enchaîne aussi quinze tours de modes, de panneaux et de dialogues, et compte les ressources graphiques et les éléments de page. Rien ne s'accumule. Ce résultat date du compteur réparé ; un essai antérieur de quarante tours, sans compteur, n'est pas retenu.

## Protocole pour une vraie machine

À faire sur au moins une machine de chaque catégorie : carte intégrée, carte dédiée de milieu de gamme, carte dédiée performante, téléphone.

### Ordinateur

1. Brancher l'alimentation, fermer les autres applications, régler l'écran sur sa résolution normale.
2. Dans le dossier du projet :

```bash
npm ci && npx playwright install chromium && npm run build
```

```bash
npm run measure
```

Ajouter `-- --sound` pour mesurer avec le son.

Une fenêtre s'ouvre et travaille seule cinq minutes environ. Ne pas la masquer. Le résultat est écrit dans `measures/`, avec la carte graphique, le navigateur, la résolution, le chargement, la mémoire et, pour chaque qualité, trois points de vue, le panneau ouvert et le verre dépoli.

3. Pour la stabilité, trente minutes de contemplation :

```bash
npm run measure -- --quality high --soak 30
```

**À vérifier d'abord** : `renderer` doit nommer la carte graphique, et non SwiftShader ou llvmpipe.

### Téléphone

Ouvrir la version privée, Paramètres. Noter le modèle, le système, le navigateur, la qualité et la valeur « Mesuré » après trente secondes immobile, dans quatre cas : de face ; au plus près ; panneau ouvert ; verre dépoli. Puis dix minutes de contemplation : noter la valeur, la chaleur, la batterie.

### Ce que l'on note

Date, version d'AETHER, machine, navigateur et version, résolution, qualité, vue, durée médiane et 95ᵉ centile par image, images par seconde, chargement, mémoire, incidents. **Une image par seconde sans ses conditions n'est pas une mesure.**

## Repères

| Médiane par image | Ressenti |
| --- | --- |
| 16,7 ms ou moins | 60 images par seconde : fluide |
| 33 ms | 30 images par seconde : acceptable pour contempler |
| Plus de 50 ms | Descendre d'une qualité |

## Essais non réalisés

| Essai | Raison |
| --- | --- |
| Carte intégrée, milieu de gamme, performante | Aucune ici |
| Téléphone réel | Aucun ici |
| Contemplation de plusieurs heures | Durée |
| Firefox et Safari | Non installés ; l'outil ne pilote que Chromium |
| Coût réel du verre dépoli | Demande une carte graphique |
