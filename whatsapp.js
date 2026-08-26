const fs = require('fs');
const path = require('path');
const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const registry = require('./commands');

const PREFIX = '.';
const PROFILE_PIC_PATH = path.join(__dirname, '..', 'assets', 'profile.jpg');

/**
 * Crée et démarre un client WhatsApp "Kira Shinigami v1" pour une session Telegram donnée.
 */
function createWhatsAppClient(sessionId, phoneNumber, callbacks) {
  const client = new Client({
    authStrategy: new LocalAuth({ clientId: sessionId }),
    puppeteer: {
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--single-process',
        '--disable-gpu',
      ],
    },
  });

  const ctx = {
    client,
    registry,
    ownerNumber: phoneNumber,
    bannedUsers: new Set(),
    botMode: 'public',
  };

  let codeRequested = false;
  client.on('qr', async () => {
    if (codeRequested) return;
    codeRequested = true;
    try {
      const code = await client.requestPairingCode(phoneNumber);
      callbacks.onPairingCode(code);
    } catch (err) {
      callbacks.onError(err);
    }
  });

  client.on('ready', async () => {
    // Applique la photo de profil "Kira Shinigami v1" si dispo
    if (fs.existsSync(PROFILE_PIC_PATH)) {
      try {
        const media = MessageMedia.fromFilePath(PROFILE_PIC_PATH);
        await client.setProfilePicture(media);
      } catch (err) {
        console.error('Impossible de définir la photo de profil :', err.message);
      }
    }
    callbacks.onReady();
  });

  client.on('disconnected', (reason) => callbacks.onDisconnected(reason));

  client.on('message', async (msg) => {
    const body = (msg.body || '').trim();
    if (!body.startsWith(PREFIX)) return;

    const senderId = msg.author || msg.from;
    if (ctx.bannedUsers.has(senderId)) return;

    if (ctx.botMode === 'private') {
      const isOwnerMsg = senderId.includes(ctx.ownerNumber);
      if (!isOwnerMsg) return;
    }

    const [cmdName, ...args] = body.slice(PREFIX.length).split(' ');
    const command = registry.get(cmdName.toLowerCase());
    if (!command) return;

    try {
      await command.handler(msg, args, ctx);
    } catch (err) {
      console.error(`Erreur commande .${cmdName} :`, err);
      await msg.reply(`❌ Erreur lors de l'exécution de .${cmdName}`);
    }
  });

  client.initialize();
  return client;
}

module.exports = { createWhatsAppClient };
