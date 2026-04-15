require('dotenv').config();

const express = require('express');
const cors = require('cors');
const db = require('./src/config/db'); // conexão SQLite
const authRoutes = require('./src/routes/authRoutes');
const adminRoutes = require('./src/routes/admin');
const authMiddleware = require('./src/middlewares/authMiddleware');
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use('/admin',authMiddleware, adminRoutes);

// Criar tabela usuarios se não existir
db.run(`
  CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    senha TEXT NOT NULL,
    is_admin INTEGER DEFAULT 0
  )
`, (err) => {
  if (err) {
    console.error("Erro ao criar tabela usuarios:", err.message);
  } else {
    console.log("Tabela usuarios pronta");
  }
});

// Criar tabela jogos
db.run(`
  CREATE TABLE IF NOT EXISTS jogos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    time_casa TEXT NOT NULL,
    time_fora TEXT NOT NULL,
    data_jogo TEXT,
    gols_casa INTEGER,
    gols_fora INTEGER
  )
`, (err) => {
  if (err) {
    console.error("Erro ao criar tabela jogos:", err.message);
  } else {
    console.log("Tabela jogos pronta");
  }
});

db.run(`
  CREATE TABLE IF NOT EXISTS palpites (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    jogo_id INTEGER NOT NULL,
    gols_casa INTEGER NOT NULL,
    gols_fora INTEGER NOT NULL,
    pontos INTEGER DEFAULT 0,
    UNIQUE(usuario_id, jogo_id)
  )
`, (err) => {
  if (err) {
    console.error("Erro ao criar tabela palpites:", err.message);
  } else {
    console.log("Tabela palpites pronta");
  }
});

// Rotas
app.use('/auth', authRoutes);

// Inicialização do servidor
app.listen(3000, () => {
  console.log('Servidor rodando na porta 3000');
});