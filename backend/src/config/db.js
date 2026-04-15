const sqlite3 = require('sqlite3').verbose();
console.log("Caminho do banco:", require('path').resolve('./database.sqlite'));
const db = new sqlite3.Database('./database.sqlite', (err) => {
  if (err) {
    console.error("Erro ao conectar no banco:", err.message);
  } else {
    console.log("Conectado ao SQLite");
  }
});

module.exports = db;