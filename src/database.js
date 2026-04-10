const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'data.json');

const DEFAULT_DB = { produtos: [], pedidos: [], nextId: { produto: 1, pedido: 1 } };

function readDB() {
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
  }
  return JSON.parse(fs.readFileSync(DB_PATH, 'utf8'));
}

function writeDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

function resetDB() {
  fs.writeFileSync(DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
}

module.exports = { readDB, writeDB, resetDB };
