# Licences et droits

> **Document de travail, pas un avis juridique.** L'inventaire est dans [ASSETS.md](ASSETS.md). Les textes complets des licences sont dans `THIRD_PARTY_NOTICES`, livré avec l'application sous le nom `THIRD_PARTY_NOTICES.txt`.

## Licence d'AETHER

**Aucune licence publique n'est choisie.** Tous droits réservés, décision du fondateur (article 13 de la charte).

## Comment les avis restent complets

Le build relève lui-même les paquets npm dont du code, un style ou une police est réellement livré (`tools/notices.ts`). S'il en trouve un qui manque aux avis, ou une version différente, **il échoue**. On relance alors `npm run notices` et on lit la différence.

## Obligations établies

| Ressource | Obligation | Où elle est remplie |
| --- | --- | --- |
| Bibliothèques MIT et ISC | Garder l'avis de copyright et le texte de la licence | `THIRD_PARTY_NOTICES` |
| Poppins, Manrope et KaTeX, OFL 1.1 | Joindre la licence ; ne pas vendre la police seule ; ne pas réutiliser un nom réservé pour une version modifiée | `THIRD_PARTY_NOTICES`, crédits de l'application |
| Chiffres et signes dérivés de Poppins, OFL 1.1 | Rester sous OFL, garder la mention de l'original. La licence de Poppins ne réserve aucun nom ; la police dérivée en porte un autre | Dans le fichier, `THIRD_PARTY_NOTICES`, [ASSETS.md](ASSETS.md) |
| Catalogue HYG v4.1, CC BY-SA 4.0 | Citer l'auteur, la licence, un lien, les modifications (section 3.a) ; partager l'adaptation sous la même licence (section 3.b) ; aucune restriction technique ajoutée | `THIRD_PARTY_NOTICES`, crédits, [ASSETS.md](ASSETS.md) |
| Instruments enregistrés, CC0 1.0 | Aucune. Cités parce que leurs auteurs le demandent | `THIRD_PARTY_NOTICES`, crédits, [AUDIO.md](AUDIO.md) |

**Deux découvertes de l'inventaire de la 0.2.3.** Newsreader, employée alors, n'était pas créditée dans l'application. Les polices mathématiques livrées par KaTeX portent dans leurs fichiers une licence OFL 1.1, alors que le paquet annonce MIT : les deux textes sont maintenant livrés.

## Le catalogue HYG, en détail

Lu dans le texte officiel de la licence le 22 décembre 2026.

- `stars.txt` reprend une part du catalogue, transformée : c'est une adaptation. Il est annoncé sous CC BY-SA 4.0. **Établi.**
- La section 4 vise le droit propre aux bases de données : la base qui reprend une part substantielle est elle-même une adaptation, « mais pas ses contenus individuels ».
- Le code d'AETHER lit ce fichier, séparé et remplaçable. Rien, dans le texte, ne dit que la licence s'étende à un programme qui utilise les données. **Probable, à confirmer.**
- Le rendu et les captures montrent des étoiles issues du catalogue. Sont-ils une adaptation ? **Question ouverte.**

**Si un juriste concluait à l'extension**, deux issues : publier les captures sous CC BY-SA 4.0, ou construire le ciel à partir d'un catalogue aux conditions plus souples. Aucune n'est engagée.

## Contenus produits avec une IA

Le code, les textes, les traductions, les dessins et la partition musicale ont été produits avec des assistants d'IA, sous la direction du fondateur. Ce que l'on peut revendiquer dessus, et l'information à donner au public, relèvent d'un juriste.

## Questions à trancher avant publication

1. Portée de CC BY-SA 4.0 sur les captures et le rendu.
2. Statut et protection des contenus produits avec une IA.
3. Licence du code, si le fondateur souhaite en choisir une.
4. Ressemblance éventuelle de la musique avec une œuvre existante.
5. Disponibilité du nom : voir [LEGAL.md](LEGAL.md).
