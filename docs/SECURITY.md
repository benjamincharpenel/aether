# Sécurité

Audit fait en v0.2.3, à la mesure d'une application statique, sans serveur, sans compte et sans donnée personnelle envoyée. **Fait par un assistant, pas par un spécialiste de la sécurité.**

## Constats

| Point | Méthode | Résultat |
| --- | --- | --- |
| Vulnérabilités connues | `npm audit`, 22 décembre 2026 | 0, dépendances de développement comprises |
| Secrets dans le dépôt | Recherche dans tous les fichiers et tout l'historique Git | Aucun trouvé |
| Chargements externes | Relevé des requêtes pendant une visite, par test | Aucun |
| Injection de contenu | React échappe les textes. Un seul endroit insère du HTML (`Tex.tsx`) : les formules de KaTeX, à partir de gabarits internes | Aucune saisie du visiteur n'y arrive. Vérifié par test |
| Saisies | Recherche et signalement, restitués comme du texte | Pas d'exécution |
| Adresses (URL) | Le seul fragment lu est `#debug`, qui expose la caméra et les paramètres dans la console | Sans effet sur la sécurité ; à retirer si la publication l'exige |
| Données gardées | Réglages abîmés ou malveillants dans `localStorage` | **Corrigé** : sept champs sur neuf n'étaient pas contrôlés à la lecture. Toute valeur inattendue reprend sa valeur d'origine |
| Liens externes | `target="_blank"` avec `noreferrer` | Conforme |
| Permissions | Plein écran, écran maintenu allumé, presse-papiers en écriture, son : toujours après un geste | Ni caméra, ni micro, ni position |
| Scripts d'installation | Fichier de verrouillage | Un seul paquet en déclare, `fsevents`, optionnel et propre à macOS |
| Erreurs | Limites d'erreur de React, messages sans détail technique | Rien n'est transmis |

## Dépendances

Aucune mise à jour forcée. Quatre paquets de développement ont une version plus récente ; aucune faille connue ne les vise. Ajout de cette version : `axe-core` (contrôle d'accessibilité, tests seulement).

## Recommandations à l'hébergeur

**Aucune protection serveur n'est active aujourd'hui** : l'hébergement définitif n'est pas choisi. En-têtes recommandés, dans `tools/security-headers.json` :

| En-tête | But |
| --- | --- |
| `Content-Security-Policy` | N'autoriser que les fichiers d'AETHER, sons compris (`media-src 'self'`) |
| `X-Content-Type-Options: nosniff` | Interdire l'interprétation d'un fichier dans un autre format |
| `Referrer-Policy: no-referrer` | Ne pas dire d'où l'on vient |
| `Permissions-Policy` | Refuser caméra, micro, position, paiement, USB |
| `Cross-Origin-Opener-Policy: same-origin` | Isoler la page |
| `Strict-Transport-Security` | Imposer HTTPS |

Un scénario parcourt l'application **sous ces en-têtes** : rien n'est bloqué. Le style intégré reste autorisé, car KaTeX et les animations en ont besoin.

`frame-ancestors 'none'` empêche d'afficher AETHER dans une autre page : à adapter si l'on veut l'intégrer ailleurs. Prévoir aussi HTTPS, la compression, un cache long pour `assets/` et aucun pour `index.html`.

## Reste à faire

Relecture par une personne compétente avant publication ; canal pour signaler une faille ; vérification des en-têtes sur l'hébergement réel.
