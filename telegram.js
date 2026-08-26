const { Telegraf } = require('telegraf');
const { createWhatsAppClient } = require('./whatsapp');

function startTelegramBot() {
  const bot = new Telegraf(process.env.TELEGRAM_BOT_TOKEN);
  const allowedIds = (process.env.ALLOWED_TELEGRAM_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);

  // Sessions WhatsApp actives par utilisateur Telegram
  const activeClients = new Map();

  function isAllowed(ctx) {
    if (allowedIds.length === 0) return true; // pas de restriction si vide
    return allowedIds.includes(String(ctx.from.id));
  }

  bot.start((ctx) =>
    ctx.reply(
      '🖤 KIRA SHINIGAMI v1 🖤\n\n' +
        'Pour connecter ton WhatsApp, envoie :\n' +
        '/connect 22990000000\n\n' +
        '(numéro au format international, sans le "+")'
    )
  );

  bot.command('connect', async (ctx) => {
    if (!isAllowed(ctx)) {
      return ctx.reply("Tu n'es pas autorisé à utiliser ce bot.");
    }

    const parts = ctx.message.text.split(' ').filter(Boolean);
    const phoneNumber = parts[1];

    if (!phoneNumber || !/^\d{8,15}$/.test(phoneNumber)) {
      return ctx.reply(
        'Numéro invalide. Exemple : /connect 22990000000 (sans le "+", sans espaces)'
      );
    }

    const sessionId = String(ctx.from.id);

    if (activeClients.has(sessionId)) {
      return ctx.reply('Une session est déjà en cours pour ce compte Telegram.');
    }

    await ctx.reply('⏳ Génération du code de pairage en cours...');

    const client = createWhatsAppClient(sessionId, phoneNumber, {
      onPairingCode: (code) => {
        ctx.reply(
          `📲 Ton code de pairage : *${code}*\n\n` +
            'Sur ton téléphone : WhatsApp > Paramètres > Appareils connectés > ' +
            'Connecter un appareil > Se connecter avec un numéro de téléphone, ' +
            'puis entre ce code.',
          { parse_mode: 'Markdown' }
        );
      },
      onReady: () => {
        ctx.reply('✅ WhatsApp connecté avec succès !');
      },
      onDisconnected: (reason) => {
        ctx.reply(`⚠️ WhatsApp déconnecté (${reason}).`);
        activeClients.delete(sessionId);
      },
      onError: (err) => {
        ctx.reply(`❌ Erreur : ${err.message}`);
        activeClients.delete(sessionId);
      },
    });

    activeClients.set(sessionId, client);
  });

  bot.command('status', (ctx) => {
    const sessionId = String(ctx.from.id);
    const connected = activeClients.has(sessionId);
    ctx.reply(connected ? '✅ Session WhatsApp active.' : '❌ Aucune session active.');
  });

  bot.command('disconnect', async (ctx) => {
    const sessionId = String(ctx.from.id);
    const client = activeClients.get(sessionId);
    if (!client) return ctx.reply('Aucune session à déconnecter.');
    await client.destroy();
    activeClients.delete(sessionId);
    ctx.reply('Session WhatsApp fermée.');
  });

  bot.launch();
  console.log('Bot Telegram démarré.');

  process.once('SIGINT', () => bot.stop('SIGINT'));
  process.once('SIGTERM', () => bot.stop('SIGTERM'));
}

module.exports = { startTelegramBot };
