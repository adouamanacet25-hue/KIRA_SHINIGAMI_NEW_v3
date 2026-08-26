function isOwner(msg, ctx) {
  const senderNumber = msg.author || msg.from;
  return senderNumber && senderNumber.includes(ctx.ownerNumber);
}

module.exports = {
  category: 'Owner',
  commands: {
    broadcast: {
      desc: "Envoie un message à tous les groupes où le bot est présent",
      handler: async (msg, args, ctx) => {
        if (!isOwner(msg, ctx)) return msg.reply('❌ Réservé au propriétaire.');
        const text = args.join(' ');
        if (!text) return msg.reply('Écris un message : .broadcast Ton message');
        const chats = await ctx.client.getChats();
        const groups = chats.filter((c) => c.isGroup);
        for (const g of groups) {
          await g.sendMessage(`📢 *Annonce*\n\n${text}`).catch(() => {});
        }
        await msg.reply(`✅ Diffusé à ${groups.length} groupe(s).`);
      },
    },
    ban: {
      desc: 'Bannit un utilisateur (le bot ignorera ses messages)',
      handler: async (msg, ctx_args, ctx) => {
        if (!isOwner(msg, ctx)) return msg.reply('❌ Réservé au propriétaire.');
        const mentions = msg.getMentions ? await msg.getMentions() : [];
        if (!mentions.length) return msg.reply('Mentionne la personne à bannir.');
        mentions.forEach((c) => ctx.bannedUsers.add(c.id._serialized));
        await msg.reply('✅ Utilisateur banni du bot.');
      },
    },
    unban: {
      desc: "Débannit un utilisateur",
      handler: async (msg, ctx_args, ctx) => {
        if (!isOwner(msg, ctx)) return msg.reply('❌ Réservé au propriétaire.');
        const mentions = msg.getMentions ? await msg.getMentions() : [];
        if (!mentions.length) return msg.reply('Mentionne la personne à débannir.');
        mentions.forEach((c) => ctx.bannedUsers.delete(c.id._serialized));
        await msg.reply('✅ Utilisateur débanni.');
      },
    },
    mode: {
      desc: 'Passe le bot en mode public ou private (.mode public / .mode private)',
      handler: async (msg, args, ctx) => {
        if (!isOwner(msg, ctx)) return msg.reply('❌ Réservé au propriétaire.');
        const mode = args[0];
        if (!['public', 'private'].includes(mode)) {
          return msg.reply('Utilisation : .mode public ou .mode private');
        }
        ctx.botMode = mode;
        await msg.reply(`✅ Mode changé : ${mode}`);
      },
    },
    setpp: {
      desc: "Change la photo de profil du bot (réponds à une image)",
      handler: async (msg, args, ctx) => {
        if (!isOwner(msg, ctx)) return msg.reply('❌ Réservé au propriétaire.');
        const quoted = await msg.getQuotedMessage().catch(() => null);
        if (!quoted || !quoted.hasMedia) {
          return msg.reply('Réponds à une image avec .setpp');
        }
        const media = await quoted.downloadMedia();
        await ctx.client.setProfilePicture(media);
        await msg.reply('✅ Photo de profil mise à jour.');
      },
    },
    restart: {
      desc: 'Redémarre le bot (nécessite un superviseur type Render/PM2)',
      handler: async (msg, args, ctx) => {
        if (!isOwner(msg, ctx)) return msg.reply('❌ Réservé au propriétaire.');
        await msg.reply('♻️ Redémarrage...');
        process.exit(0);
      },
    },
  },
};
