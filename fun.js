const QUOTES = [
  "\"Je vais devenir le dieu du nouveau monde.\"",
  "\"Les humains qui s'amusent le plus sont ceux qui vivent selon leurs propres règles.\"",
  "\"Ce carnet est tombé dans le mauvais monde... ou plutôt dans le bon.\"",
  "\"Tout se déroule comme je l'avais prévu.\"",
  "\"Je suis Justice.\"",
];

const RYUK_FACTS = [
  "Ryuk adore les pommes plus que tout au monde.",
  "Ryuk s'ennuyait tellement dans le Shinigami Realm qu'il a laissé tomber son carnet exprès.",
  "Ryuk ne prend jamais parti, il observe juste par pur divertissement.",
];

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

module.exports = {
  category: 'Fun / Death Note',
  commands: {
    quote: {
      desc: 'Citation aléatoire (thème Death Note)',
      handler: async (msg) => msg.reply(`💀 ${pick(QUOTES)}`),
    },
    ryuk: {
      desc: 'Un fait aléatoire sur Ryuk',
      handler: async (msg) => msg.reply(`🍎 ${pick(RYUK_FACTS)}`),
    },
    apple: {
      desc: 'Ryuk réclame une pomme',
      handler: async (msg) => msg.reply('🍎 Ryuk : "Donne-moi une pomme, je m\'ennuie..."'),
    },
    rules: {
      desc: 'Rappelle une règle du Death Note',
      handler: async (msg) => {
        const rules = [
          'Règle 1 : L\'humain dont le nom est écrit dans ce carnet mourra.',
          'Règle 2 : Ce carnet ne prendra effet que si l\'auteur a en tête le visage de la personne en écrivant son nom.',
          'Règle 4 : Si la cause de la mort n\'est pas précisée, la personne meurt simplement d\'une crise cardiaque.',
        ];
        await msg.reply(`📓 ${pick(rules)}`);
      },
    },
    judge: {
      desc: 'Message humoristique de "jugement" (pour rire, sans mention réelle de mort)',
      handler: async (msg) => {
        const contact = await msg.getContact();
        await msg.reply(`⚖️ Kira observe ${contact.pushname || 'cette personne'} de près... 👀 (pour rire !)`);
      },
    },
  },
};
