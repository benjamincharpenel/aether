# Sources

> Écrit à partir de `src/data/sources.ts` par `npm run docs`. Ne pas modifier à la main : corriger le registre.

54 sources. Vérifiée : 44. Partielle : 4. Citée, non consultée : 6.

« Vérifiée » : le document ou sa prépublication a été ouvert, et ce qui est utilisé ici y a été retrouvé. Cela ne vaut pas expertise. « Par extraits » : des passages du document ont été lus, pas le document. « Citée, non consultée » : rien du document n’a été lu ; d’autres, qui ont été ouverts, le citent et sont nommés. « Non consultée » : rien n’a été lu, et rien d’ouvert ne dit ce qu’il contient.

« Licence », « Droits » et « Utilisation par AETHER » sont trois choses différentes. « Non relevé » veut dire que l’information n’a pas été lue, pas qu’elle n’existe pas.

**Champ `access`.** Avant la v0.2.3, une source ne portait que `opened` ou `excerpt`. Il se déduit maintenant du statut : `opened` si le document a été ouvert, `excerpt` si seuls des extraits en ont été lus, `unconsulted` sinon.

## K. Schwarzschild 1916 (`schwarzschild1916`)

K. Schwarzschild. *On the gravitational field of a mass point according to Einstein’s theory (English translation)*. Sitzungsber. Preuss. Akad. Wiss., 189, 1916-01-13.

- **Lien** : <https://arxiv.org/abs/physics/9905030>
- **DOI** : non renseigné ; **arXiv** : physics/9905030 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Traduction anglaise de S. Antoci et A. Loinger, arXiv v1
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - La solution à symétrie sphérique et statique, et l’équation des trajectoires.
- **Limites**
  - L’article ne parle ni d’horizon ni de trou noir : ces notions, bien plus tardives, sont appuyées sur d’autres sources.
  - La date est celle de la communication à l’Académie.
- **Utilisée par** : Atlas « Trou noir » ; Atlas « Métrique de Schwarzschild » ; Atlas « Géodésique » ; Atlas « Dilatation temporelle » ; Atlas « Décalage gravitationnel vers le rouge » ; unité `schwarzschildRadius` ; formule « Rayon de Schwarzschild » ; formule « Rythme d’une horloge immobile » ; formule « Décalage gravitationnel vers le rouge » ; formule « Étirement de marée à l’horizon » ; formule « Métrique de Schwarzschild » ; formule « Trajet de la lumière, tel que calculé ici » ; modèle « Trajets de la lumière, moteur sans rotation » ; modèle « Horloge locale » ; SC-007

## S. M. Carroll 1997 (`carroll1997`)

S. M. Carroll. *Lecture notes on general relativity*. Institute for Theoretical Physics, Santa Barbara, 1997-12-03.

- **Lien** : <https://arxiv.org/abs/gr-qc/9712019>
- **DOI** : non renseigné ; **arXiv** : gr-qc/9712019 ; **version** : v1
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Horizon en r = 2GM, surface de genre lumière ; singularité de coordonnées (chapitre 7).
  - Orbite circulaire de la lumière en 3GM (éq. 7.51) ; dernière orbite stable en 6GM, L = √12 GM (éq. 7.54 et 7.55).
  - Masse, charge et moment cinétique suffisent à décrire un trou noir ; déviation géodésique et décalage gravitationnel.
- **Limites**
  - L’équation 7.30 donne 12G²M²/r⁶ pour l’invariant de Kretschmann. Le calcul refait ici donne 12 r_s²/r⁶, soit quatre fois plus : c’est cette valeur qui est affichée.
- **Utilisée par** : Atlas « Trou noir » ; Atlas « Horizon des événements » ; Atlas « Sphère de photons » ; Atlas « Dernière orbite stable » ; Atlas « Singularité » ; Atlas « Relativité générale » ; Atlas « Espace-temps » ; Atlas « Dilatation temporelle » ; Atlas « Décalage gravitationnel vers le rouge » ; Atlas « Forces de marée » ; Atlas « Chute libre » ; modèle « Trajets de la lumière, moteur sans rotation » ; modèle « Matière du disque » ; modèle « Décalages de la lumière » ; modèle « Horloge locale » ; SC-003 ; SC-007

## F. W. Dyson 1920 (`dyson1920`)

F. W. Dyson, A. S. Eddington, C. Davidson. *A determination of the deflection of light by the Sun’s gravitational field, from observations made at the total eclipse of May 29, 1919*. Phil. Trans. R. Soc. A 220, 291, 1920.

- **Lien** : <https://doi.org/10.1098/rsta.1920.0009>
- **DOI** : 10.1098/rsta.1920.0009 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Partielle ; **consultée** : 2026-12-22 ; **lu** : Texte issu de la numérisation, archive.org, philtrans06337895
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Valeur prévue de 1,75″, conclusion en faveur de cette valeur, et plaques discordantes de Sobral à 0,93″.
- **Limites**
  - Le résultat principal, 1,98″, est illisible dans le texte numérisé. Il est lu dans Kennefick 2007, qui cite l’article.
- **Utilisée par** : Atlas « Relativité générale » ; Atlas « Lentille gravitationnelle »

## D. Kennefick (`kennefick2007`)

D. Kennefick. *Not only because of theory: Dyson, Eddington and the competing myths of the 1919 eclipse expedition*. arXiv.

- **Lien** : <https://arxiv.org/abs/0709.0685>
- **DOI** : non renseigné ; **arXiv** : 0709.0685 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Tableau des mesures de 1919 et de leur réanalyse de 1979 : 1,98 ± 0,18″, puis 1,90 ± 0,11″, pour 1,75″ prévus.
- **Utilisée par** : Atlas « Lentille gravitationnelle »

## J. L. Synge 1966 (`synge1966`)

J. L. Synge. *The escape of photons from gravitationally intense stars*. MNRAS 131, 463, 1966.

- **Lien** : <https://doi.org/10.1093/mnras/131.3.463>
- **DOI** : 10.1093/mnras/131.3.463 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : © Royal Astronomical Society
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Équation 14, demi-angle du cône d’échappement : sin²χ = (27/4)(ρ − 1)/ρ³, avec ρ = r/r_s. C’est la formule utilisée ici pour l’ombre.
  - À plus de 1,5 r_s, tout rayon émis vers l’extérieur s’échappe.
- **Limites**
  - L’article parle d’une étoile, jamais d’une ombre : le lien est fait par Perlick et Tsupko 2022.
- **Utilisée par** : Atlas « Ombre du trou noir » ; Atlas « Sphère de photons » ; Atlas « M87* » ; Atlas « Taille apparente » ; formule « Rayon de l’ombre vue de très loin » ; formule « Taille angulaire de l’ombre, d’ici » ; modèle « Trajets de la lumière, moteur sans rotation »

## V. Perlick 2022 (`perlick2022`)

V. Perlick, O. Yu. Tsupko. *Calculating black hole shadows: review of analytical studies*. arXiv, 2022-01-25.

- **Lien** : <https://arxiv.org/abs/2105.07101>
- **DOI** : non renseigné ; **arXiv** : 2105.07101 ; **version** : v2
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Formule de Synge pour un observateur statique (éq. 2) ; sphère de photons en 3m ; paramètre d’impact critique 3√3 m (éq. 8).
  - L’existence d’une formule linéarisée de la déviation, donnée par Einstein en 1915, sans qu’elle y soit écrite.
  - L’ombre couvre la moitié du ciel pour un observateur placé sur la sphère de photons.
- **Limites**
  - La date est celle de la version 2 de la prépublication.
- **Utilisée par** : Atlas « Horizon des événements » ; Atlas « Ombre du trou noir » ; Atlas « Sphère de photons » ; Atlas « Ombre d’un trou noir qui tourne » ; Atlas « Lentille gravitationnelle » ; modèle « Trajets de la lumière, moteur sans rotation » ; modèle « Déviation au loin » ; modèle « Repères posés sur l’image » ; modèle « Lumière autour d’un trou noir en rotation » ; SC-010 ; SC-011 ; SINGULARITY `model.exact.lightPaths`

## J. M. Bardeen 1972 (`bardeen1972`)

J. M. Bardeen, W. H. Press, S. A. Teukolsky. *Rotating black holes: locally nonrotating frames, energy extraction, and scalar synchrotron radiation*. ApJ 178, 347, 1972.

- **Lien** : <https://doi.org/10.1086/151796>
- **DOI** : 10.1086/151796 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : © 1972. The American Astronomical Society. All rights reserved.
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Sans rotation : orbite des photons en 3M, dernière orbite stable en 6M (équations 2.18 à 2.21).
  - À rotation maximale, énergie de la dernière orbite stable égale à 1/√3 (équation 2.23), soit 42 % libérés.
  - Avec rotation : métrique, horizon, limite statique, constantes du mouvement et orbites circulaires (équations 2.1 à 2.21), observateur sans moment cinétique (équations 3.1 et 3.2).
- **Utilisée par** : Atlas « Horizon des événements » ; Atlas « Ombre du trou noir » ; Atlas « Sphère de photons » ; Atlas « Dernière orbite stable » ; Atlas « Trou noir en rotation » ; Atlas « Ergosphère » ; Atlas « Entraînement de l’espace » ; Atlas « Disque dans le sens du trou noir » ; Atlas « Disque à contresens du trou noir » ; Atlas « Ombre d’un trou noir qui tourne » ; Atlas « Dilatation temporelle » ; Atlas « Décalage gravitationnel vers le rouge » ; Atlas « Photon » ; Atlas « Effet Doppler relativiste » ; Atlas « Disque d’accrétion » ; formule « Sphère de photons » ; formule « Dernière orbite stable » ; formule « Énergie libérée jusqu’au bord interne » ; formule « Durée d’une orbite au bord interne » ; formule « Vitesse du gaz au bord interne » ; formule « Horizon d’un trou noir en rotation » ; formule « Limite statique » ; formule « Dernière orbite stable, avec rotation » ; formule « Durée d’une orbite au bord interne, avec rotation » ; formule « Entraînement de l’espace, loin du trou noir » ; modèle « Température et éclat du disque mince » ; modèle « Matière du disque » ; modèle « Décalages de la lumière » ; modèle « Horloge locale » ; modèle « Orbites autour d’un trou noir en rotation » ; modèle « Regarder un trou noir en rotation » ; modèle « Lumière autour d’un trou noir en rotation » ; modèle « Schéma de l’espace entraîné » ; SC-010 ; SC-011 ; SINGULARITY `model.simple.image` ; SINGULARITY `model.exact.lightPaths` ; SINGULARITY `model.exact.shifts` ; SINGULARITY `model.exact.dragging` ; SINGULARITY `model.approximated.split`

## R. P. Kerr 1963 (`kerr1963`)

R. P. Kerr. *Gravitational field of a spinning mass as an example of algebraically special metrics*. Physical Review Letters 11, 237, 1963.

- **Lien** : <https://doi.org/10.1103/PhysRevLett.11.237>
- **DOI** : 10.1103/PhysRevLett.11.237 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Citée, non consultée ; **consultée** : jamais ; **lu** : Rien de ce document, ni en entier ni par extraits
- **Connue par** : J. M. Bardeen 1972
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Première solution pour une masse en rotation. Référence relevée dans des articles ouverts, et racontée par son auteur en 2007 (arXiv 0706.1109), dont le début a été lu.
- **Limites**
  - L’article de 1963 n’a pas été ouvert : AETHER prend la métrique chez Bardeen et al. (1972).
- **Utilisée par** : Atlas « Trou noir en rotation » ; modèle « Orbites autour d’un trou noir en rotation » ; SC-010

## B. Carter 1968 (`carter1968`)

B. Carter. *Global structure of the Kerr family of gravitational fields*. Physical Review 174, 1559, 1968.

- **Lien** : <https://doi.org/10.1103/PhysRev.174.1559>
- **DOI** : 10.1103/PhysRev.174.1559 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Citée, non consultée ; **consultée** : jamais ; **lu** : Rien de ce document, ni en entier ni par extraits
- **Connue par** : J. M. Bardeen 1972 ; S. E. Gralla 2020 ; V. Perlick 2022
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Quatrième constante du mouvement, qui sépare les équations des trajets. Citée ainsi par Bardeen et al. (1972), Gralla et Lupsasca (2020), Perlick et Tsupko (2022).
- **Limites**
  - L’article n’a pas été ouvert : les équations viennent de Bardeen et al. (1972).
- **Utilisée par** : Atlas « Trou noir en rotation » ; modèle « Lumière autour d’un trou noir en rotation » ; SC-010

## I. D. Novikov 1973 (`novikovThorne1973`)

I. D. Novikov, K. S. Thorne. *Astrophysics of black holes*. Black Holes (Les Astres Occlus), Gordon and Breach, p. 343, 1973.

- **Lien** : <https://ui.adsabs.harvard.edu/abs/1973blho.conf..343N/abstract>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Citée, non consultée ; **consultée** : jamais ; **lu** : Rien de ce document, ni en entier ni par extraits
- **Connue par** : D. N. Page 1974 ; M. A. Abramowicz 2013
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Disque mince relativiste. Citée ainsi par Page et Thorne (1974), Abramowicz et Fragile (2013), Li et al. (2005).
- **Limites**
  - Le livre n’a pas été ouvert. AETHER ne calcule pas encore son disque ainsi.
- **Utilisée par** : modèle « Orbites autour d’un trou noir en rotation »

## K. S. Thorne 1974 (`thorne1974`)

K. S. Thorne. *Disk-accretion onto a black hole. II. Evolution of the hole*. ApJ 191, 507, 1974-07-15.

- **Lien** : <https://ui.adsabs.harvard.edu/abs/1974ApJ...191..507T/abstract>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : © 1974. The American Astronomical Society. All rights reserved.
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Rotation limitée à 0,998 environ par la lumière du disque que le trou noir avale.
  - Tableau 1, énergie libérée sans puis avec la lumière avalée : 0,0572 et 0,0570 sans rotation ; 0,318 et 0,302 à 0,9978. Les quatre valeurs ont été recalculées ici.
- **Utilisée par** : Atlas « Trou noir en rotation » ; Atlas « Disque dans le sens du trou noir » ; modèle « Température et éclat du disque mince » ; modèle « Orbites autour d’un trou noir en rotation » ; SC-009

## C. T. Cunningham 1975 (`cunningham1975`)

C. T. Cunningham. *The effects of redshifts and focusing on the spectrum of an accretion disk around a Kerr black hole*. ApJ 202, 788, 1975-12-15.

- **Lien** : <https://doi.org/10.1086/154033>
- **DOI** : 10.1086/154033 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : © 1975. The American Astronomical Society. All rights reserved.
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Équations A7 à A10 : vitesse du gaz en orbite et rapport des fréquences reçue et émise.
- **Utilisée par** : modèle « Lumière autour d’un trou noir en rotation » ; SINGULARITY `model.exact.shifts`

## S. E. Gralla 2020 (`grallaLupsasca2020`)

S. E. Gralla, A. Lupsasca. *Null geodesics of the Kerr exterior*. Physical Review D, 2020.

- **Lien** : <https://arxiv.org/abs/1910.12881>
- **DOI** : non renseigné ; **arXiv** : 1910.12881 ; **version** : v3
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v3
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Solutions exactes des trajets par fonctions elliptiques. Les équations 19, 38, 95 et B35 à B59 ont été programmées et servent de contrôle.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Ombre du trou noir » ; Atlas « Ombre d’un trou noir qui tourne » ; modèle « Lumière autour d’un trou noir en rotation »

## L.-X. Li 2005 (`li2005`)

L.-X. Li, E. R. Zimmerman, R. Narayan, J. E. McClintock. *Multi-temperature blackbody spectrum of a thin accretion disk around a Kerr black hole: model computations and comparison with observations*. arXiv, 2005.

- **Lien** : <https://arxiv.org/abs/astro-ph/0411583>
- **DOI** : non renseigné ; **arXiv** : astro-ph/0411583 ; **version** : v2
- **Statut** : Vérifiée ; **consultée** : 2026-12-24 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Partie 3.1 : pour un disque standard sans rotation, 1,7 % de l’énergie émise revient sur le disque, 0,66 % est captée par le trou noir, 97,6 % s’échappe. À une rotation de 0,9999 : 27, 4 et 69 %.
- **Limites**
  - Seules la partie 3.1 et les définitions qu’elle utilise ont été lues. Leur disque absorbe puis réémet cette lumière, ce qu’AETHER ne fait pas.
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Lumière de retour » ; modèle « Température et éclat du disque mince » ; SINGULARITY `model.missing.returning`

## C. Cunningham 1976 (`cunningham1976`)

C. Cunningham. *Returning radiation in accretion disks around black holes*. ApJ 208, 534, 1976-09-01.

- **Lien** : <https://articles.adsabs.harvard.edu/full/1976ApJ...208..534C>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-25 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : © 1976. The American Astronomical Society. All rights reserved.
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Tableau 5 : flux qui revient sur le disque, comparé au flux produit sur place, anneau par anneau, pour 0,9, 0,99, 0,9981 et 0,9999. Négligeable jusqu’à 0,9 ; comparable ou supérieur à partir de 0,999.
  - Le bord interne ne recule presque pas. Le spectre change au-dessus de 10 keV et au-dessous de 10 eV environ, dans son modèle.
- **Limites**
  - Son tableau 5 compare des flux mesurés par qui tourne avec le gaz, anneau par anneau : ce ne sont pas les parts d’énergie totale de Li et al. (2005). Les deux ne se comparent pas directement.
  - Les parties sur le disque externe ont été parcourues, non vérifiées.
- **Utilisée par** : Atlas « Lumière de retour » ; modèle « Température et éclat du disque mince » ; SINGULARITY `model.missing.returning`

## C. W. F. Everitt et al. 2011 (`everitt2011`)

C. W. F. Everitt et al.. *Gravity Probe B: Final Results of a Space Experiment to Test General Relativity*. Physical Review Letters 106, 221101, 2011.

- **Lien** : <https://doi.org/10.1103/PhysRevLett.106.221101>
- **DOI** : 10.1103/PhysRevLett.106.221101 ; **arXiv** : 1105.3456 ; **version** : v1
- **Statut** : Vérifiée ; **consultée** : 2026-12-25 ; **lu** : Prépublication arXiv, v1
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Quatre gyroscopes en orbite polaire autour de la Terre, à 642 km. Entraînement mesuré : −37,2 ± 7,2 millièmes de seconde d’arc par an ; prédit : −39,2.
  - Effet géodétique, dans la même expérience : −6 601,8 ± 18,3 mesuré, −6 606,1 prédit.
  - Des charges électriques à la surface des gyroscopes ont créé des forces imprévues, modélisées ensuite dans l’analyse.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Entraînement de l’espace »

## I. Ciufolini et al. 2019 (`ciufolini2019`)

I. Ciufolini et al.. *An improved test of the general relativistic effect of frame-dragging using the LARES and LAGEOS satellites*. Eur. Phys. J. C 79, 872, 2019.

- **Lien** : <https://doi.org/10.1140/epjc/s10052-019-7386-z>
- **DOI** : 10.1140/epjc/s10052-019-7386-z ; **arXiv** : 1910.09908 ; **version** : v2
- **Statut** : Vérifiée ; **consultée** : 2026-12-25 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Tirs laser sur trois satellites : 7 ans pour LARES, 26 ans pour LAGEOS et LAGEOS 2. Entraînement mesuré : 0,9910 fois la prédiction, avec 0,0006 d’erreur statistique et 0,02 à 0,04 d’erreur systématique estimée.
- **Limites**
  - L’erreur systématique vient surtout du champ de gravité de la Terre. Elle est estimée par les auteurs ; celle de mesures antérieures par LAGEOS a été discutée (Iorio et al. 2011).
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Entraînement de l’espace »

## L. Iorio 2011 (`iorio2011`)

L. Iorio, H. I. M. Lichtenegger, M. L. Ruggiero, C. Corda. *Phenomenology of the Lense-Thirring effect in the Solar System*. Astrophysics and Space Science 331, 351, 2011.

- **Lien** : <https://doi.org/10.1007/s10509-010-0489-5>
- **DOI** : 10.1007/s10509-010-0489-5 ; **arXiv** : 1009.3225 ; **version** : v2
- **Statut** : Partielle ; **consultée** : 2026-12-25 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Pour les mesures LAGEOS de l’époque, l’incertitude totale est encore débattue : 20 à 30 % selon des évaluations prudentes, 10 à 15 % selon d’autres.
- **Limites**
  - Seuls le résumé et l’introduction de la partie 2 ont été lus. Antérieur à LARES, lancé en 2012.
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Entraînement de l’espace »

## J. Lense 1918 (`lenseThirring1918`)

J. Lense, H. Thirring. *Über den Einfluss der Eigenrotation der Zentralkörper auf die Bewegung der Planeten und Monde nach der Einsteinschen Gravitationstheorie*. Physikalische Zeitschrift 19, 156, 1918.

- **Lien** : <https://arxiv.org/abs/1105.3456>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Citée, non consultée ; **consultée** : jamais ; **lu** : Rien de ce document, ni en entier ni par extraits
- **Connue par** : C. W. F. Everitt et al. 2011 ; L. Iorio 2011 ; I. Ciufolini et al. 2019
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Premier calcul de l’entraînement du plan d’une orbite autour d’un corps qui tourne, d’après Everitt et al. (2011).
- **Limites**
  - L’article lui-même n’a pas été consulté. Le lien mène au document qui le cite.
- **Utilisée par** : Atlas « Entraînement de l’espace »

## M. Visser 2007 (`visser2007`)

M. Visser. *The Kerr spacetime: a brief introduction*. arXiv, 2007.

- **Lien** : <https://arxiv.org/abs/0706.0622>
- **DOI** : non renseigné ; **arXiv** : 0706.0622 ; **version** : v3
- **Statut** : Partielle ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v3
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Coordonnées cartésiennes de Kerr-Schild, régulières à l’horizon et sur l’axe : elles servent aux calculs de contrôle.
- **Limites**
  - Seules les parties sur ces coordonnées ont été lues.
- **Utilisée par** : modèle « Lumière autour d’un trou noir en rotation »

## N. I. Shakura 1973 (`shakura1973`)

N. I. Shakura, R. A. Sunyaev. *Black holes in binary systems. Observational appearance*. A&A 24, 337, 1973.

- **Lien** : <https://ui.adsabs.harvard.edu/abs/1973A%26A....24..337S/abstract>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Équation 2.6, énergie rayonnée par chaque face : (3/8π) GMṀ/R³ [1 − √(R₀/R)], avec un maximum en R = 1,36 R₀.
  - Couple négligé sur la dernière orbite stable ; efficacité α du transport, laissée libre.
- **Limites**
  - Les auteurs renvoient eux-mêmes à Novikov et Thorne pour une théorie relativiste.
- **Utilisée par** : Atlas « Disque d’accrétion » ; Atlas « Limite d’Eddington » ; Atlas « Moment cinétique » ; Atlas « Proportionnalité » ; formule « Limite d’Eddington » ; modèle « Matière du disque » ; SC-006 ; SC-008 ; SC-009

## D. N. Page 1974 (`pageThorne1974`)

D. N. Page, K. S. Thorne. *Disk-accretion onto a black hole. I. Time-averaged structure of accretion disk*. ApJ 191, 499, 1974-07-15.

- **Lien** : <https://ui.adsabs.harvard.edu/abs/1974ApJ...191..499P/abstract>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : © 1974. The American Astronomical Society. All rights reserved.
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Équations 11b, 12 et 15n : énergie rayonnée par chaque face d’un disque mince, relativité générale comprise.
  - Sans rotation, l’équation 15n donne un coefficient √3/2 devant le logarithme. L’intégrale de l’équation 12, refaite ici, donne la même valeur.
- **Limites**
  - Les auteurs jugent eux-mêmes peu raisonnable de négliger la lumière que le disque se renvoie.
  - AETHER ne calcule pas encore son disque ainsi : ce modèle ne sert qu’à mesurer l’écart.
- **Utilisée par** : Atlas « Disque d’accrétion » ; formule « Matière avalée chaque seconde » ; formule « Température maximale du disque mince » ; modèle « Température et éclat du disque mince » ; SC-006 ; SC-008 ; SC-009 ; SINGULARITY `model.exact.disk` ; SINGULARITY `model.approximated.edge`

## M. A. Abramowicz 2013 (`abramowicz2013`)

M. A. Abramowicz, P. C. Fragile. *Foundations of black hole accretion disk theory*. Living Reviews in Relativity, 2013-01-21.

- **Lien** : <https://arxiv.org/abs/1104.5499>
- **DOI** : non renseigné ; **arXiv** : 1104.5499 ; **version** : v3
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v3
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Le disque mince cesse de convenir vers 0,3 fois la limite d’Eddington, quand l’advection compte (partie 6).
  - Contraintes attribuées à la turbulence, sans doute d’origine magnétique ; écoulements dominés par l’advection.
  - Limite d’Eddington : 1,2 × 10³⁸ erg/s par masse solaire (valeur arrondie de l’article).
- **Limites**
  - La borne basse de 1 % utilisée ici n’y est pas énoncée comme limite du disque mince.
  - La date est celle de la version 3 de la prépublication.
- **Utilisée par** : Atlas « Dernière orbite stable » ; Atlas « Disque d’accrétion » ; Atlas « Limite d’Eddington » ; Atlas « Moment cinétique » ; Atlas « Sagittarius A* » ; modèle « Température et éclat du disque mince »

## S. W. Hawking 1975 (`hawking1975`)

S. W. Hawking. *Particle creation by black holes*. Commun. Math. Phys. 43, 199, 1975.

- **Lien** : <https://doi.org/10.1007/BF02345020>
- **DOI** : 10.1007/BF02345020 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Citée, non consultée ; **consultée** : jamais ; **lu** : Rien de ce document, ni en entier ni par extraits
- **Connue par** : D. N. Page 2004
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - La relation T = κ/2π, lue dans Page 2004, qui l’attribue à Hawking.
- **Limites**
  - Ouverture tentée le 22 décembre 2026 : le site qui l’héberge refuse les lectures automatiques. Une personne peut l’ouvrir.
- **Utilisée par** : Atlas « Rayonnement de Hawking » ; formule « Température de Hawking »

## D. N. Page 2004 (`page2004`)

D. N. Page. *Hawking radiation and black hole thermodynamics*. New Journal of Physics, Focus Issue on Relativity, 2004-12-31.

- **Lien** : <https://arxiv.org/abs/hep-th/0409024>
- **DOI** : non renseigné ; **arXiv** : hep-th/0409024 ; **version** : v3
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v3
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Température proportionnelle à la gravité de surface, T = κ/2π en unités naturelles, et sa découverte par Hawking.
- **Limites**
  - La date est celle de la version 3 de la prépublication.
- **Utilisée par** : Atlas « Rayonnement de Hawking »

## J.-P. Luminet 1979 (`luminet1979`)

J.-P. Luminet. *Image of a spherical black hole with thin accretion disk*. A&A 75, 228, 1979.

- **Lien** : <https://ui.adsabs.harvard.edu/abs/1979A%26A....75..228L/abstract>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article numérisé, NASA Astrophysics Data System
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Paramètre d’impact critique 3√3 M ; déviation proche de 4M/P loin du trou noir.
  - Équation 19, décalage d’un gaz en orbite ; éclat total variant comme sa puissance quatrième.
  - Disque relativiste de Page et Thorne : éclat maximal vers r = 9,55 M.
- **Limites**
  - L’équation 15 imprime un coefficient √3/3. Les valeurs numériques de l’article, 9,55 et 1,146 × 10⁻⁴, ne se retrouvent qu’avec √3/2, qui est aussi celui de Page et Thorne 1974.
- **Utilisée par** : Atlas « Ombre du trou noir » ; Atlas « Anneau de photons » ; Atlas « Lentille gravitationnelle » ; Atlas « Décalage gravitationnel vers le rouge » ; Atlas « Effet Doppler relativiste » ; Atlas « Disque d’accrétion » ; formule « Rayon de l’ombre vue de très loin » ; formule « Effet Doppler, gaz venant droit vers nous » ; formule « Déviation de la lumière, loin du trou noir » ; modèle « Déviation au loin » ; modèle « Température et éclat du disque mince » ; modèle « Décalages de la lumière » ; SC-005 ; SC-006 ; SC-009 ; SINGULARITY `model.exact.disk`

## F. J. Ballesteros 2012 (`ballesteros2012`)

F. J. Ballesteros. *New insights into black bodies*. EPL 97, 34008, 2012.

- **Lien** : <https://doi.org/10.1209/0295-5075/97/34008>
- **DOI** : 10.1209/0295-5075/97/34008 ; **arXiv** : 1201.1809 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Équation 14, température d’après l’indice B−V : les quatre coefficients.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Corps noir » ; Atlas « Étoile » ; modèle « Couleur d’un corps chaud » ; modèle « Ciel étoilé » ; SINGULARITY `model.exact.stars`

## C. Wyman 2013 (`wyman2013`)

C. Wyman, P.-P. Sloan, P. Shirley. *Simple analytic approximations to the CIE XYZ color matching functions*. Journal of Computer Graphics Techniques 2(2), 2013.

- **Lien** : <https://jcgt.org/published/0002/02/01/>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article complet, site de la revue
- **Licence** : CC BY-ND 3.0. Pour l’article, d’après sa dernière page.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Tableau 1 : les sept amplitudes et les sept longueurs d’onde centrales, identiques à celles utilisées.
  - Les quatorze largeurs y sont données par leur inverse ; celles utilisées en sont les inverses, arrondis au dixième de nanomètre.
  - Écart maximal avec la table CIE 1931, de 380 à 780 nm : 0,024 mesuré ici, 0,022 d’après l’article.
- **Utilisée par** : Atlas « Corps noir » ; modèle « Couleur d’un corps chaud »

## Colour Developers (`cie1931`)

Colour Developers. *CIE 1931 2° standard observer, colour matching functions, 1 nm table*. colour-science/colour.

- **Lien** : <https://github.com/colour-science/colour>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Fichier colour/colorimetry/datasets/cmfs.py, branche develop
- **Licence** : BSD 3-Clause. Pour la bibliothèque qui contient la table, d’après son fichier LICENSE. Celle de la publication de la CIE n’a pas été relevée.
- **Droits** : Copyright 2013 Colour Developers
- **Utilisation par AETHER** : extrait utilisé par les tests, non livré
- **Retrouvé ou confirmé**
  - Table de 360 à 830 nm, qui sert à contrôler l’ajustement de Wyman et al.
- **Limites**
  - Copie faite par une bibliothèque libre : la publication d’origine de la CIE n’a pas été ouverte.
- **Utilisée par** : modèle « Couleur d’un corps chaud »

## O. James 2015 (`james2015`)

O. James, E. von Tunzelmann, P. Franklin, K. S. Thorne. *Gravitational lensing by spinning black holes in astrophysics, and in the movie Interstellar*. Class. Quantum Grav. 32, 065001, 2015.

- **Lien** : <https://doi.org/10.1088/0264-9381/32/6/065001>
- **DOI** : 10.1088/0264-9381/32/6/065001 ; **arXiv** : 1502.03808 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v2
- **Licence** : CC BY-NC-SA 3.0. Pour la prépublication, d’après sa page arXiv.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Ombre aplatie d’un côté par la rotation ; décalages Doppler volontairement omis dans le film.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Trou noir » ; Atlas « Ombre du trou noir » ; Atlas « Trou noir en rotation » ; Atlas « Entraînement de l’espace » ; Atlas « Ombre d’un trou noir qui tourne » ; Atlas « Lentille gravitationnelle » ; Atlas « Effet Doppler relativiste » ; modèle « Décalages de la lumière » ; modèle « Regarder un trou noir en rotation »

## A. Prša et al. 2016 (`prsa2016`)

A. Prša et al.. *Nominal values for selected solar and planetary quantities: IAU 2015 Resolution B3*. AJ 152, 41, 2016.

- **Lien** : <https://arxiv.org/abs/1605.09788>
- **DOI** : non renseigné ; **arXiv** : 1605.09788 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Valeurs nominales du Soleil (GM, rayon, luminosité, température), de la Terre et de Jupiter (GM, rayon équatorial).
  - Unité astronomique : 149 597 870 700 m.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : unité `solarMass` ; unité `earthMass` ; unité `kilometre` ; unité `astronomicalUnit` ; unité `kelvin` ; unité `solarLuminosity` ; comparaison « Terre » ; comparaison « Jupiter » ; comparaison « Soleil » ; comparaison « Surface du Soleil » ; modèle « Valeurs et comparaisons » ; SINGULARITY `model.method.values`

## GRAVITY Collaboration 2018 (`gravity2018`)

GRAVITY Collaboration. *Detection of the gravitational redshift in the orbit of the star S2 near the Galactic centre massive black hole*. A&A 615, L15, 2018.

- **Lien** : <https://doi.org/10.1051/0004-6361/201833718>
- **DOI** : 10.1051/0004-6361/201833718 ; **arXiv** : 1807.09409 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Détection de la somme du décalage gravitationnel et de l’effet Doppler transverse.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Relativité générale » ; Atlas « Décalage gravitationnel vers le rouge » ; Atlas « Sagittarius A* » ; SC-002

## Event Horizon Telescope Collaboration 2019 (`eht2019`)

Event Horizon Telescope Collaboration. *First M87 Event Horizon Telescope results. I. The shadow of the supermassive black hole*. ApJL 875, L1, 2019.

- **Lien** : <https://doi.org/10.3847/2041-8213/ab0ec7>
- **DOI** : 10.3847/2041-8213/ab0ec7 ; **arXiv** : 1906.11238 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article complet
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Anneau de 42 ± 3 µas, masse de (6,5 ± 0,7) × 10⁹ masses solaires, distance de 16,8 ± 0,8 Mpc, observation à 1,3 mm.
- **Utilisée par** : Atlas « Trou noir » ; Atlas « Ombre du trou noir » ; Atlas « Event Horizon Telescope » ; Atlas « M87* » ; unité `microarcsecond` ; SINGULARITY `preset.eht2019`

## NASA Goddard Space Flight Center 2019 (`nasa2019`)

NASA Goddard Space Flight Center, J. Schnittman. *Black hole accretion disk visualization*. NASA SVS 13326, 2019-09-25.

- **Lien** : <https://svs.gsfc.nasa.gov/13326/>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - L’anneau de photons : plusieurs anneaux de plus en plus fins, faits de lumière qui a contourné le trou noir deux ou trois fois, ou plus.
  - Le côté du disque qui s’approche paraît plus clair. L’image ne dépend pas de la masse.
- **Limites**
  - La page dit l’ombre « environ deux fois » plus grande que l’horizon ; la valeur calculée vue de loin est 2,6.
- **Utilisée par** : Atlas « Anneau de photons »

## J. C. A. Miller-Jones et al. 2021 (`millerjones2021`)

J. C. A. Miller-Jones et al.. *Cygnus X-1 contains a 21-solar mass black hole. Implications for massive star winds*. Science 371, 1046, 2021.

- **Lien** : <https://doi.org/10.1126/science.abb3363>
- **DOI** : 10.1126/science.abb3363 ; **arXiv** : 2102.09091 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Masse de 21,2 ± 2,2 masses solaires ; rotation estimée proche du maximum, a* > 0,9985.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Trou noir » ; Atlas « Trou noir en rotation » ; Atlas « Cygnus X-1 » ; SINGULARITY `preset.millerjones2021`

## GRAVITY Collaboration 2022 (`gravity2022`)

GRAVITY Collaboration. *Mass distribution in the Galactic Center based on interferometric astrometry of multiple stellar orbits*. A&A 657, L12, 2022.

- **Lien** : <https://doi.org/10.1051/0004-6361/202142465>
- **DOI** : 10.1051/0004-6361/202142465 ; **arXiv** : 2112.07478 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : CC BY 4.0. Pour la prépublication, d’après sa page arXiv.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Masse centrale de 4,30 × 10⁶ masses solaires (4,297 ± 0,012).
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Trou noir » ; Atlas « Voie lactée » ; Atlas « Sagittarius A* » ; comparaison « Sagittarius A* » ; SINGULARITY `preset.gravity2022`

## Event Horizon Telescope Collaboration 2022 (`eht2022`)

Event Horizon Telescope Collaboration. *First Sagittarius A* Event Horizon Telescope results. I. The shadow of the supermassive black hole in the center of the Milky Way*. ApJL 930, L12, 2022.

- **Lien** : <https://doi.org/10.3847/2041-8213/ac6674>
- **DOI** : 10.3847/2041-8213/ac6674 ; **arXiv** : 2311.08680 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v2
- **Licence** : CC BY 4.0. Pour la prépublication, d’après sa page arXiv.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Anneau de 51,8 ± 2,3 µas ; diamètre de l’ombre estimé à 48,7 ± 7,0 µas.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Ombre du trou noir » ; Atlas « Event Horizon Telescope » ; Atlas « Sagittarius A* »

## BIPM 2019 (`bipm2019`)

BIPM. *The International System of Units (SI Brochure), 9th edition*. Bureau international des poids et mesures, 2019.

- **Lien** : <https://doi.org/10.59161/AUEZ1291>
- **DOI** : 10.59161/AUEZ1291 ; **arXiv** : non renseigné ; **version** : 9
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Brochure du SI, fichier PDF
- **Licence** : CC BY 4.0. Pour la brochure, d’après sa mention de droits.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Vitesse de la lumière, définitions du SI, table des unités hors SI (unité astronomique, minute, heure, jour, degré).
- **Utilisée par** : Atlas « Lumière » ; Atlas « Photon » ; unité `kilogram` ; unité `metre` ; unité `kilometre` ; unité `nanometre` ; unité `astronomicalUnit` ; unité `second` ; unité `millisecond` ; unité `minute` ; unité `hour` ; unité `day` ; unité `speedOfLight` ; unité `kilometrePerSecond` ; unité `standardGravity` ; unité `kelvin` ; unité `hertz` ; unité `degree` ; unité `radian` ; unité `microarcsecond` ; unité `watt` ; unité `percent` ; unité `ratio` ; unité `powerOfTen` ; unité `planckConstant` ; unité `boltzmannConstant` ; formule « Temps de trajet de la lumière, en espace plat » ; comparaison « Heure » ; comparaison « Jour » ; modèle « Valeurs et comparaisons »

## P. J. Mohr 2025 (`codata2022`)

P. J. Mohr, D. B. Newell, B. N. Taylor, E. Tiesinga. *CODATA recommended values of the fundamental physical constants: 2022*. Rev. Mod. Phys. 97, 025002, 2025.

- **Lien** : <https://arxiv.org/abs/2409.03787>
- **DOI** : non renseigné ; **arXiv** : 2409.03787 ; **version** : 2022
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : CC BY 4.0. Pour la prépublication, d’après sa page arXiv.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - G, σ, σ_T, m_p et la constante de Wien, chiffre par chiffre.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Spectre électromagnétique » ; Atlas « Corps noir » ; unité `solarMass` ; unité `earthMass` ; unité `gravitationalConstant` ; unité `stefanBoltzmannConstant` ; unité `thomsonCrossSection` ; unité `protonMass` ; unité `wienConstant` ; formule « Couleur la plus émise » ; formule « Rayonnement d’un corps noir » ; modèle « Couleur d’un corps chaud » ; modèle « Valeurs et comparaisons » ; SC-001 ; SINGULARITY `model.method.values`

## International Astronomical Union (`iauMeasuring`)

International Astronomical Union. *Measuring the Universe: the IAU and astronomical units*. IAU.

- **Lien** : <https://iauarchive.eso.org/public/themes/measuring/>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Citée, non consultée ; **consultée** : jamais ; **lu** : Rien de ce document, ni en entier ni par extraits
- **Connue par** : BIPM 2019 ; A. Prša et al. 2016
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - L’unité astronomique, retrouvée dans la brochure du SI et dans Prša 2016.
- **Limites**
  - Ouverture tentée le 22 décembre 2026 : page introuvable sur iau.org, en panne sur son archive.
  - La définition de l’année-lumière par l’année julienne n’a pas été lue dans un document ouvert.
- **Utilisée par** : unité `astronomicalUnit` ; unité `lightYear` ; unité `parsec` ; unité `year` ; comparaison « Orbite de la Terre » ; comparaison « Terre–Soleil » ; comparaison « Terre » ; comparaison « Année »

## E. E. Mamajek et al. 2015 (`mamajek2015`)

E. E. Mamajek et al.. *IAU 2015 Resolution B2 on recommended zero points for the bolometric magnitude scales*. IAU, 2015.

- **Lien** : <https://arxiv.org/abs/1510.06262>
- **DOI** : non renseigné ; **arXiv** : 1510.06262 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Valeur du parsec et points zéro des magnitudes.
- **Utilisée par** : unité `parsec` ; unité `magnitude` ; formule « Magnitude et éclat »

## NASA (`nasaMoon`)

NASA, D. R. Williams. *Moon fact sheet*. NASA Space Science Data Coordinated Archive.

- **Lien** : <https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Rayon moyen de 1737,4 km, demi-grand axe de 0,3844 × 10⁶ km, révolution de 27,3217 jours.
- **Utilisée par** : unité `day` ; unité `degree` ; unité `microarcsecond` ; comparaison « Lune » ; comparaison « Terre–Lune » ; comparaison « Pleine lune »

## NASA (`nasaNeptune`)

NASA, D. R. Williams. *Neptune fact sheet*. NASA Space Science Data Coordinated Archive.

- **Lien** : <https://nssdc.gsfc.nasa.gov/planetary/factsheet/neptunefact.html>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Demi-grand axe de 30,069 ua.
- **Utilisée par** : unité `astronomicalUnit` ; unité `hour` ; comparaison « Orbite de Neptune » ; comparaison « Soleil–Neptune »

## NASA Johnson Space Center (`nasaStation`)

NASA Johnson Space Center. *Space Station orbit tutorial*. NASA.

- **Lien** : <https://eol.jsc.nasa.gov/Tools/orbitTutorial.htm>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Une orbite dure de 90 à 93 minutes ; 92 est utilisé ici.
- **Utilisée par** : comparaison « Station spatiale »

## NASA (`nasaSun`)

NASA. *Sun: facts*. NASA Science.

- **Lien** : <https://science.nasa.gov/sun/facts>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Cœur du Soleil à environ 15 millions de degrés.
- **Utilisée par** : comparaison « Cœur du Soleil »

## NASA (`nasaProxima`)

NASA. *Our nearest celestial neighbor*. NASA Science.

- **Lien** : <https://science.nasa.gov/exoplanets/other-stars-other-worlds/our-nearest-celestial-neighbor-an-exotic-3-star-system>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Proxima du Centaure à 4,25 années-lumière.
- **Utilisée par** : unité `lightYear`

## NASA (`nasaAnatomy`)

NASA. *Black hole anatomy*. NASA Science.

- **Lien** : <https://science.nasa.gov/universe/black-holes/anatomy>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - La singularité : un point de densité infinie prévu par la relativité générale.
- **Utilisée par** : Atlas « Singularité »

## ESA (`esaGalaxy`)

ESA. *Guide to our Galaxy*. ESA, Gaia.

- **Lien** : <https://www.esa.int/Science_Exploration/Space_Science/Gaia/Guide_to_our_galaxy>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Page web officielle
- **Licence** : non relevée
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Rayon du disque d’étoiles : environ 50 000 années-lumière.
- **Utilisée par** : Atlas « Voie lactée » ; modèle « Voie lactée »

## D. J. Fixsen 2009 (`fixsen2009`)

D. J. Fixsen. *The temperature of the cosmic microwave background*. ApJ 707, 916, 2009.

- **Lien** : <https://doi.org/10.1088/0004-637X/707/2/916>
- **DOI** : 10.1088/0004-637X/707/2/916 ; **arXiv** : 0911.1955 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Température de 2,72548 ± 0,00057 K.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Rayonnement de Hawking » ; comparaison « Fond du ciel »

## S. E. Gralla 2019 (`gralla2019`)

S. E. Gralla, D. E. Holz, R. M. Wald. *Black hole shadows, photon rings, and lensing rings*. Phys. Rev. D 100, 024018, 2019.

- **Lien** : <https://doi.org/10.1103/PhysRevD.100.024018>
- **DOI** : 10.1103/PhysRevD.100.024018 ; **arXiv** : 1906.00873 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v2
- **Licence** : Licence de diffusion accordée à arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Intervalles de l’anneau de lentille (5,02 à 6,17 M) et de l’anneau de photons (5,19 à 5,23 M), vus de face.
  - Une zone sombre plus petite que la courbe critique si le gaz émet jusqu’à l’horizon.
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Ombre du trou noir » ; Atlas « Anneau de photons »

## N. Ashby 2003 (`ashby2003`)

N. Ashby. *Relativity in the Global Positioning System*. Living Rev. Relativ. 6, 1, 2003.

- **Lien** : <https://doi.org/10.12942/lrr-2003-1>
- **DOI** : 10.12942/lrr-2003-1 ; **arXiv** : non renseigné ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Article complet, PubMed Central, PMC5253894
- **Licence** : non relevée
- **Droits** : © The Author(s) 2003
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Avance prévue de 446,5 × 10⁻¹², mesurée à 442,5 × 10⁻¹² sur le satellite NTS-2 : 38 microsecondes par jour.
  - Sans ces corrections, le système ne fonctionnerait pas.
- **Limites**
  - Les « kilomètres par jour » viennent d’un calcul : 38 microsecondes multipliées par la vitesse de la lumière.
- **Utilisée par** : Atlas « Relativité générale » ; Atlas « Dilatation temporelle »

## R. Narayan 1994 (`narayan1994`)

R. Narayan, I. Yi. *Advection-dominated accretion: a self-similar solution*. ApJ 428, L13, 1994.

- **Lien** : <https://doi.org/10.1086/187381>
- **DOI** : 10.1086/187381 ; **arXiv** : astro-ph/9403052 ; **version** : non renseignée
- **Statut** : Partielle ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - Écoulements où l’énergie est emportée par le gaz au lieu d’être rayonnée.
- **Limites**
  - L’interruption du disque mince à distance du trou noir, à faible débit, n’y a pas été trouvée.
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Dernière orbite stable » ; Atlas « Sagittarius A* »

## A. M. Beloborodov 2002 (`beloborodov2002`)

A. M. Beloborodov. *Gravitational bending of light near compact objects*. ApJ 566, L85, 2002.

- **Lien** : <https://doi.org/10.1086/339511>
- **DOI** : 10.1086/339511 ; **arXiv** : astro-ph/0201117 ; **version** : non renseignée
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Prépublication arXiv, v1
- **Licence** : Licence de diffusion présumée par arXiv. Pour la prépublication, d’après sa page arXiv. Elle permet à arXiv de la diffuser et ne dit rien d’une réutilisation par d’autres.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : citée comme référence ; le document n’est pas livré
- **Retrouvé ou confirmé**
  - La relation 1 − cos α = (1 − cos ψ)(1 − r_s/R).
- **Limites**
  - La version imprimée n’a pas été comparée à la prépublication.
- **Utilisée par** : Atlas « Lentille gravitationnelle » ; modèle « Repères posés sur l’image »

## D. Nash (astronexus) (`hyg`)

D. Nash (astronexus). *HYG Database: Hipparcos, Yale Bright Star and Gliese catalogues*. astronexus.

- **Lien** : <https://codeberg.org/astronexus/hyg>
- **DOI** : non renseigné ; **arXiv** : non renseigné ; **version** : 4.1
- **Statut** : Vérifiée ; **consultée** : 2026-12-22 ; **lu** : Fichier hygdata_v41.csv, depuis l’ancien dépôt GitHub de l’auteur
- **Licence** : CC BY-SA 4.0. Pour le catalogue, d’après le fichier hyg/README.md de son ancien dépôt.
- **Droits** : titulaire non relevé
- **Utilisation par AETHER** : données transformées et livrées avec l’application
- **Retrouvé ou confirmé**
  - 41 487 étoiles jusqu’à la magnitude 8, dont 112 sans indice de couleur. Le fichier livré se régénère à l’identique.
- **Limites**
  - Le dépôt actuel de l’auteur, sur Codeberg, a refusé la lecture (trop de demandes). La licence est lue dans le fichier hyg/README.md de l’ancien dépôt.
- **Utilisée par** : Atlas « Corps noir » ; Atlas « Étoile » ; unité `magnitude` ; modèle « Ciel étoilé » ; SC-004 ; SINGULARITY `model.simple.choices` ; SINGULARITY `model.exact.stars`
