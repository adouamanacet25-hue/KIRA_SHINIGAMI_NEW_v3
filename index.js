const general = require('./general');
const admin = require('./admin');
const owner = require('./owner');
const fun = require('./fun');

const ALL_CATEGORIES = [general, admin, owner, fun];

function buildFlatMap() {
  const map = new Map();
  for (const cat of ALL_CATEGORIES) {
    for (const [name, cmd] of Object.entries(cat.commands)) {
      map.set(name, cmd);
    }
  }
  return map;
}

const flatCommands = buildFlatMap();

module.exports = {
  getCategories: () => ALL_CATEGORIES,
  get: (name) => flatCommands.get(name),
  count: () => flatCommands.size,
};
