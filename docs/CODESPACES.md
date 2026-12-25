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

## Depuis un Codespace resté sur `main`

`main` porte encore la 0.2.4. Arrêter le serveur avec Ctrl + C, puis, dans l'ordre :

```bash
git status --short
```

Rien ne doit s'afficher. Sinon, ces fichiers ont été modifiés dans le Codespace : les garder d'abord avec `git stash`.

```bash
git fetch origin singularity-ii-v0.3.0:refs/remotes/origin/singularity-ii-v0.3.0
```

```bash
git switch singularity-ii-v0.3.0 || git switch -c singularity-ii-v0.3.0 --track origin/singularity-ii-v0.3.0
```

```bash
git pull --ff-only && npm ci && npm run dev
```

`npm ci` demande Node.js 22.12 ou plus récent. Si `node --version` donne moins : `nvm install 22 && nvm use 22`.

## La musique

```bash
npm run music
```

Les deux morceaux arrivent avec le dépôt : rien à déposer. « Présent et conforme » veut dire que la musique joue. « Absent » : le Codespace n'est pas à jour, relancer `git pull`.

## Bon à savoir

- **Laisser les ports en Private** : rien n'est publié, comme demandé par le fondateur.
- Un Codespace ouvert consomme le quota du compte GitHub. L'arrêter après usage : github.com/codespaces, **Stop codespace**. La configuration ne demande aucune machine particulière : la plus petite suffit.
- Ces pages d'aide changent chez GitHub : les noms de boutons n'ont pas été vérifiés à l'écran.
