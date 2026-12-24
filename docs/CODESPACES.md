# Prévisualiser AETHER dans GitHub Codespaces

Rien n'est publié : la page s'ouvre par un port **privé**, visible du seul compte qui possède le Codespace. Le calcul de l'image se fait sur **votre** ordinateur ; le Codespace ne fait qu'envoyer les fichiers.

## Ouvrir

Sur GitHub, choisir la branche `singularity-ii-v0.3.0`, puis **Code**, **Codespaces**, **Create codespace on singularity-ii-v0.3.0**. L'installation se fait seule. Dans le terminal :

```bash
npm run dev
```

Puis onglet **Ports**, ligne 5173, icône du globe : **ouvrir dans un onglet entier**, pas dans l'aperçu intégré à l'éditeur, trop petit et parfois sans son. Laisser **Visibility** sur **Private**.

Pour juger la fluidité, préférer la version optimisée, port 4173 :

```bash
npm run build:private && npm run preview:private
```

## Vérifier que c'est la dernière version

Arrêter le serveur avec Ctrl + C, puis :

```bash
git switch singularity-ii-v0.3.0 && git pull && npm ci
```

```bash
git log -1 --format=%h
```

Relancer AETHER et cliquer sur le numéro de version, en bas à gauche (sous le titre sur un téléphone). **La ligne « Commit » doit donner le même code**, et la version être celle de `package.json`. Si ce n'est pas le cas, recharger la page avec Ctrl + Maj + R. « modifié depuis » veut dire qu'un fichier a changé dans le Codespace.

## La musique

```bash
npm run music
```

- **Conforme** : la musique joue.
- **Absent** : AETHER joue l'ambiance, et le panneau du son dit « Aucun morceau dans cette version ». Glisser `AETHER.m4a` et `GENESIS.m4a`, sous ces noms exacts, dans le dossier `music` de l'éditeur, puis relancer le serveur. Pourquoi ils n'arrivent pas toujours seuls : [music/README.md](../music/README.md).

## Bon à savoir

- **Ne jamais passer un port en Public** tant que les droits de la musique ne sont pas confirmés.
- Un Codespace ouvert consomme le quota du compte GitHub. L'arrêter après usage : github.com/codespaces, **Stop codespace**. La configuration ne demande aucune machine particulière : la plus petite suffit.
- Ces pages d'aide changent chez GitHub : les noms de boutons n'ont pas été vérifiés à l'écran.
