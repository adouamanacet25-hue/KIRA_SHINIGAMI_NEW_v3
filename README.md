# Kira Shinigami v1

Bot WhatsApp thème Death Note, connecté via un **bot Telegram** avec un
**code de pairage**. Préfixe des commandes : `.`

## Statut des commandes

Ce départ contient un socle **fonctionnel et réel** (pas des stubs vides)
réparti sur 4 catégories, prêt à être branché :

- **Général** (8) : menu, ping, aide, heure, whoami, owner, sticker
- **Admin groupe** (8) : kick, promote, demote, mute, unmute, tagall,
  hidetag, setgroupname, setgroupdesc
- **Owner** (6) : broadcast, ban, unban, mode, setpp, restart
- **Fun / Death Note** (5) : quote, ryuk, apple, rules, judge

Soit **~27 commandes réelles** pour l'instant. Pour arriver à 150 sans
remplir avec du vide, on va ajouter des catégories entières au même
niveau de qualité (ex: téléchargeur, convertisseur, jeux, économie
virtuelle, modération avancée...) — dis-moi lesquelles t'intéressent et
je les ajoute.

## Comment ça marche

1. `/connect <numéro>` sur le bot Telegram (sans le `+`)
2. Le bot Telegram envoie un code de pairage à 8 chiffres
3. Sur le téléphone : WhatsApp → Appareils connectés → Connecter un
   appareil → Se connecter avec un numéro → entrer le code
4. Une fois connecté, la photo de profil du compte WhatsApp est
   automatiquement mise à jour avec l'image fournie
5. Le propriétaire du bot = le numéro utilisé pour la connexion
   (utilisé pour les commandes owner)

## Installation locale

```bash
npm install
cp .env.example .env
# remplis TELEGRAM_BOT_TOKEN et ALLOWED_TELEGRAM_IDS
npm start
```

## Déploiement sur Render

Identique à tes autres bots (BOT MD X K, Kira Death Bot) :

1. Repo GitHub → Render → **New → Background Worker**
2. Build : `npm install`
3. Start : `npm start`
4. Variables d'environnement : `TELEGRAM_BOT_TOKEN`, `ALLOWED_TELEGRAM_IDS`

## Structure

```
src/
  index.js        → point d'entrée
  telegram.js      → bot Telegram (pairing code)
  whatsapp.js       → client WhatsApp + dispatch des commandes
  commands/
    index.js       → registre central
    general.js
    admin.js
    owner.js
    fun.js
assets/
  profile.jpg      → photo de profil du bot
```

## Ajouter une commande

Dans le fichier de catégorie concerné (`src/commands/*.js`) :

```js
maCommande: {
  desc: 'Ce que fait la commande',
  handler: async (msg, args, ctx) => {
    await msg.reply('Résultat');
  },
},
```

`ctx` donne accès à `client`, `ownerNumber`, `bannedUsers`, `botMode`.
