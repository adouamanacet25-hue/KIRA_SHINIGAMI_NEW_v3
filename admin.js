async function getMentionedIds(msg) {
  return msg.getMentions ? (await msg.getMentions()).map((c) => c.id._serialized) : [];
}

async function requireGroupAdmin(msg) {
  const chat = await msg.getChat();
  if (!chat.isGroup) {
    await msg.reply('Cette commande fonctionne uniquement dans un groupe.');
    return null;
  }
  const senderId = (await msg.getContact()).id._serialized;
  const participant = chat.participants.find((p) => p.id._serialized === senderId);
  if (!participant || !participant.isAdmin) {
    await msg.reply('Seul un admin du groupe peut utiliser cette commande.');
    return null;
  }
  return chat;
}

module.exports = {
  category: 'Admin groupe',
  commands: {
    kick: {
      desc: 'Expulse le(s) membre(s) mentionné(s)',
      handler: async (msg) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        const ids = await getMentionedIds(msg);
        if (!ids.length) return msg.reply('Mentionne un membre à expulser.');
        await chat.removeParticipants(ids);
        await msg.reply('✅ Membre(s) expulsé(s).');
      },
    },
    promote: {
      desc: 'Passe le(s) membre(s) mentionné(s) admin',
      handler: async (msg) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        const ids = await getMentionedIds(msg);
        if (!ids.length) return msg.reply('Mentionne un membre à promouvoir.');
        await chat.promoteParticipants(ids);
        await msg.reply('✅ Membre(s) promu(s) admin.');
      },
    },
    demote: {
      desc: "Retire le statut d'admin au(x) membre(s) mentionné(s)",
      handler: async (msg) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        const ids = await getMentionedIds(msg);
        if (!ids.length) return msg.reply('Mentionne un membre à rétrograder.');
        await chat.demoteParticipants(ids);
        await msg.reply('✅ Membre(s) rétrogradé(s).');
      },
    },
    mute: {
      desc: 'Seuls les admins peuvent écrire dans le groupe',
      handler: async (msg) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        await chat.setMessagesAdminsOnly(true);
        await msg.reply('🔇 Groupe verrouillé (admins uniquement).');
      },
    },
    unmute: {
      desc: 'Tout le monde peut de nouveau écrire',
      handler: async (msg) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        await chat.setMessagesAdminsOnly(false);
        await msg.reply('🔊 Groupe déverrouillé.');
      },
    },
    tagall: {
      desc: 'Mentionne tous les membres du groupe',
      handler: async (msg, args) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        const mentions = chat.participants.map((p) => p.id._serialized);
        const text = args.join(' ') || 'Attention à tous !';
        await chat.sendMessage(text, { mentions });
      },
    },
    hidetag: {
      desc: 'Envoie un message en mentionnant tout le monde sans les afficher',
      handler: async (msg, args) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        const mentions = chat.participants.map((p) => p.id._serialized);
        await chat.sendMessage(args.join(' ') || '📢', { mentions });
      },
    },
    setgroupname: {
      desc: 'Change le nom du groupe',
      handler: async (msg, args) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        const name = args.join(' ');
        if (!name) return msg.reply('Indique un nom : .setgroupname Nouveau nom');
        await chat.setSubject(name);
        await msg.reply('✅ Nom du groupe changé.');
      },
    },
    setgroupdesc: {
      desc: 'Change la description du groupe',
      handler: async (msg, args) => {
        const chat = await requireGroupAdmin(msg);
        if (!chat) return;
        const desc = args.join(' ');
        if (!desc) return msg.reply('Indique une description.');
        await chat.setDescription(desc);
        await msg.reply('✅ Description changée.');
      },
    },
  },
};
