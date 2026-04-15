const db = require('../config/db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
  const { nome, email, senha } = req.body;

  const hash = await bcrypt.hash(senha, 10);

  db.run(
    `INSERT INTO usuarios (nome, email, senha) VALUES (?, ?, ?)`,
    [nome, email, hash],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Usuário criado", id: this.lastID });
    }
  );
};

exports.login = (req, res) => {
  const { email, senha } = req.body;

  db.get(
    `SELECT * FROM usuarios WHERE email = ?`,
    [email],
    async (err, user) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      if (!user) {
        return res.status(400).json({ error: "Usuário não encontrado" });
      }

      const valido = await bcrypt.compare(senha, user.senha);

      if (!valido) {
        return res.status(401).json({ error: "Senha inválida" });
      }

      const token = jwt.sign(
      { 
        id: user.id,
        is_admin: user.is_admin
      },
      process.env.JWT_SECRET
    );

      res.json({
    token,
    user: {
    id: user.id,
    nome: user.nome,
    is_admin: user.is_admin
    }
});
    }
  );
};