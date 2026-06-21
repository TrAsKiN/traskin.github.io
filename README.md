# traskin.github.io

Portfolio de Simon « TrAsKiN » Marchal — « Sarang Console », un tableau de bord
développeur alimenté en direct par l'API GitHub publique.

## Développement

```bash
npm install
npm start      # ng serve
npm run build  # build de production
npm run lint   # eslint (TS + templates)
npm run format # prettier --write
```

## Token GitHub (optionnel, local)

L'API GitHub publique est limitée à **60 requêtes/h par IP** sans authentification.
Pour lever cette limite (→ 5000 req/h) en local, dépose un token dans le
`localStorage` du navigateur — rien n'est committé :

```js
localStorage.setItem('gh_token', 'ghp_xxx'); // puis recharge la page
localStorage.removeItem('gh_token');         // pour le retirer
```

Un token **fine-grained sans scope** (ou classique en lecture seule / `public_repo`)
suffit : seules des données publiques sont lues.
