const PREFIX = '.';

module.exports = {
  category: 'Général',
  commands: {
    menu: {
      desc: 'Affiche le menu des commandes',
      handler: async (msg, args, ctx) => {
        const cats = ctx.registry.getCategories();
        let text = '🖤 *KIRA SHINIGAMI v1* 🖤\n\n';
        for (const cat of cats) {
          text += `*${cat.category}*\n`;
          for (const name of Object.keys(cat.commands)) {
            text += `${PREFIX}${name}\n`;
          }
          text += '\n';
        }
        await msg.reply(text);
      },
    },
    ping: {
      desc: 'Vérifie que le bot répond',
      handler: async (msg) => {
        const start = Date.now();
        const sent = await msg.reply('🏓 Pong...');
        await sent.edit(`🏓 Pong ! (${Date.now() - start}ms)`);
      },
    },
    aide: {
      desc: "Affiche l'aide",
      handler: async (msg) => {
        await msg.reply(
          `Préfixe des commandes : "${PREFIX}"\nTape ${PREFIX}menu pour voir toutes les commandes.`
        );
      },
    },
    heure: {
      desc: 'Donne la date et l\'heure actuelles',
      handler: async (msg) => {
        await msg.reply(new Date().toLocaleString('fr-FR'));
      },
    },
    whoami: {
      desc: "Affiche ton numéro et ton nom",
      handler: async (msg) => {
        const contact = await msg.getContact();
        await msg.reply(`📱 ${contact.number}\n👤 ${contact.pushname || 'Inconnu'}`);
      },
    },
    owner: {
      desc: 'Affiche le contact du propriétaire du bot',
      handler: async (msg, args, ctx) => {
        await msg.reply(`👑 Propriétaire : wa.me/${ctx.ownerNumber}`);
      },
    },
    sticker: {
      desc: "Convertit l'image/vidéo à laquelle tu réponds en sticker",
      handler: async (msg) => {
        const quoted = await msg.getQuotedMessage().catch(() => null);
        const target = quoted && quoted.hasMedia ? quoted : msg.hasMedia ? msg : null;
        if (!target) return msg.reply('Réponds à une image/vidéo avec .sticker');
        const media = await target.downloadMedia();
        await msg.reply(media, undefined, { sendMediaAsSticker: true });
      },
    },
  },
};
