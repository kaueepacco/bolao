const express = require('express');
const router = express.Router();
const verificarAdmin = require('../middlewares/adminMiddleware');
const db = require('../config/db');

router.get('/jogos', verificarAdmin, (req, res) => {

  db.all(`SELECT * FROM jogos ORDER BY data_jogo ASC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });

});

router.post('/jogos', verificarAdmin, (req, res) => {

  const { time_casa, time_fora, data_jogo } = req.body;

  db.run(
    `INSERT INTO jogos (time_casa, time_fora, data_jogo)
     VALUES (?, ?, ?)`,
    [time_casa, time_fora, data_jogo],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      res.json({
        message: "Jogo criado com sucesso",
        id: this.lastID
      });
    }
  );

});

router.post('/resultado/:id', verificarAdmin, (req, res) => {

  const jogoId = req.params.id;
  const { gols_casa, gols_fora } = req.body;

  db.run(
    `UPDATE jogos SET gols_casa = ?, gols_fora = ? WHERE id = ?`,
    [gols_casa, gols_fora, jogoId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: "Resultado atualizado com sucesso" });
    }
  );

});

router.post('/calcular/:jogoId', verificarAdmin, (req, res) => {
  const jogoId = req.params.jogoId;

  db.get(
    `SELECT * FROM jogos WHERE id = ?`,
    [jogoId],
    (err, jogo) => {
      if (err) return res.status(500).json({ error: err.message });

      if (!jogo || jogo.gols_casa === null) {
        return res.status(400).json({ error: "Resultado ainda não definido" });
      }

      db.all(
        `SELECT * FROM palpites WHERE jogo_id = ?`,
        [jogoId],
        (err, palpites) => {
          if (err) return res.status(500).json({ error: err.message });

          palpites.forEach(palpite => {
            let pontos = 0;

            // placar exato
            if (
              palpite.gols_casa === jogo.gols_casa &&
              palpite.gols_fora === jogo.gols_fora
            ) {
              pontos = 3;
            }
            // acertou vencedor
            else if (
              (palpite.gols_casa > palpite.gols_fora &&
               jogo.gols_casa > jogo.gols_fora) ||
              (palpite.gols_casa < palpite.gols_fora &&
               jogo.gols_casa < jogo.gols_fora) ||
              (palpite.gols_casa === palpite.gols_fora &&
               jogo.gols_casa === jogo.gols_fora)
            ) {
              pontos = 1;
            }

            db.run(
              `UPDATE palpites SET pontos = ? WHERE id = ?`,
              [pontos, palpite.id]
            );
          });

          res.json({ message: "Pontuação calculada!" });
        }
      );
    }
  );
});

router.put('/jogos/:id', (req, res) => {

  const { 
    time_casa, 
    time_fora, 
    data_jogo, 
    gols_casa, 
    gols_fora 
  } = req.body;

  db.run(
    `UPDATE jogos 
     SET time_casa = ?, 
         time_fora = ?, 
         data_jogo = ?, 
         gols_casa = ?, 
         gols_fora = ?
     WHERE id = ?`,
    [
      time_casa,
      time_fora,
      data_jogo,
      gols_casa ?? null,
      gols_fora ?? null,
      req.params.id
    ],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ message: "Jogo atualizado com sucesso" });
    }
  );

});

router.delete('/jogos/:id', (req, res) => {
  db.run(
    `DELETE FROM jogos WHERE id = ?`,
    [req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Jogo excluído com sucesso" });
    }
  );
});

router.get('/usuarios', (req, res) => {

  db.all(
    `SELECT id, nome, email, is_admin FROM usuarios`,
    [],
    (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    }
  );

});

const bcrypt = require('bcrypt');

router.post('/usuarios', async (req, res) => {

  const { nome, email, senha, is_admin } = req.body;

  const senhaHash = await bcrypt.hash(senha, 10);

  db.run(
    `INSERT INTO usuarios (nome, email, senha, is_admin)
     VALUES (?, ?, ?, ?)`,
    [nome, email, senhaHash, is_admin ? 1 : 0],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Usuário criado com sucesso" });
    }
  );

});

router.put('/usuarios/:id', (req, res) => {

  const { nome, email, is_admin } = req.body;

  db.run(
    `UPDATE usuarios 
     SET nome = ?, email = ?, is_admin = ?
     WHERE id = ?`,
    [nome, email, is_admin ? 1 : 0, req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Usuário atualizado" });
    }
  );

});

router.delete('/usuarios/:id', (req, res) => {

  db.run(
    `DELETE FROM usuarios WHERE id = ?`,
    [req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json({ message: "Usuário excluído" });
    }
  );

});

module.exports = router;