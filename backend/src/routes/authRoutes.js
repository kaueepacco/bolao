const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middlewares/authMiddleware');
const adminMiddleware = require('../middlewares/adminMiddleware');
const db = require('../config/db');
const verificarAdmin = require('../middlewares/adminMiddleware');

// Registro
router.post('/register', authController.register);

// Login
router.post('/login', authController.login);

// Rota protegida
router.get('/perfil', authMiddleware, (req, res) => {
  res.json({
    message: 'Você está autenticado!',
    userId: req.userId
  });
});

// Criar jogo
router.post('/jogos', authMiddleware, adminMiddleware, (req, res) => {
  const { time_casa, time_fora, data_jogo } = req.body;

  db.run(
    `INSERT INTO jogos (time_casa, time_fora, data_jogo)
     VALUES (?, ?, ?)`,
    [time_casa, time_fora, data_jogo],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({
        message: "Jogo criado",
        id: this.lastID
      });
    }
  );
});

// Listar jogos
router.get('/jogos', authMiddleware, (req, res) => {

  const usuario_id = req.user.id;

  db.all(`
    SELECT 
      j.*,
      p.gols_casa AS meu_gols_casa,
      p.gols_fora AS meu_gols_fora
    FROM jogos j
    LEFT JOIN palpites p
      ON j.id = p.jogo_id
      AND p.usuario_id = ?
  `, [usuario_id], (err, jogos) => {

    if (err) return res.status(500).json({ error: err.message });

    const jogosFormatados = jogos.map(jogo => ({
      ...jogo,
      ja_palpito: jogo.meu_gols_casa != null
    }));

    res.json(jogosFormatados);
  });
});

router.post('/palpites', authMiddleware, (req, res) => {

  const { jogo_id, gols_casa, gols_fora } = req.body;
  const usuario_id = req.user.id;

  // 1️⃣ Buscar data do jogo
  db.get(
    `SELECT data_jogo FROM jogos WHERE id = ?`,
    [jogo_id],
    (err, jogo) => {

      if (err) return res.status(500).json({ error: err.message });
      if (!jogo) return res.status(404).json({ message: "Jogo não encontrado" });

      const agora = new Date();
      const dataJogo = new Date(jogo.data_jogo);

      // 2️⃣ Bloquear se já começou
      if (agora >= dataJogo) {
        return res.status(403).json({
          message: "Não é possível palpitar após o início do jogo"
        });
      }

      // 3️⃣ Verificar se já existe palpite
db.get(
  `SELECT id FROM palpites WHERE usuario_id = ? AND jogo_id = ?`,
  [usuario_id, jogo_id],
  (err, palpiteExistente) => {

    if (err) return res.status(500).json({ error: err.message });

    if (palpiteExistente) {

      // 🔄 ATUALIZA SE JÁ EXISTIR
      db.run(
        `UPDATE palpites 
         SET gols_casa = ?, gols_fora = ?
         WHERE id = ?`,
        [gols_casa, gols_fora, palpiteExistente.id],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          return res.json({
            message: "Palpite atualizado com sucesso"
          });
        }
      );

    } else {

      // 🆕 INSERE SE NÃO EXISTIR
      db.run(
        `INSERT INTO palpites (usuario_id, jogo_id, gols_casa, gols_fora, pontos)
         VALUES (?, ?, ?, ?, 0)`,
        [usuario_id, jogo_id, gols_casa, gols_fora],
        function (err) {
          if (err) return res.status(500).json({ error: err.message });

          return res.status(201).json({
            message: "Palpite registrado com sucesso"
          });
        }
      );

    }

  }
);

    }
  );

});

router.put('/jogos/:id/resultado', authMiddleware, adminMiddleware, (req, res) => {
  const { gols_casa, gols_fora } = req.body;
  const jogoId = req.params.id;

  db.run(
    `UPDATE jogos 
     SET gols_casa = ?, gols_fora = ?
     WHERE id = ?`,
    [gols_casa, gols_fora, jogoId],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ message: "Resultado atualizado" });
    }
  );
});

router.post('/calcular/:jogoId', authMiddleware, adminMiddleware, (req, res) => {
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


router.get('/ranking', (req, res) => {
  db.all(`
    SELECT 
      usuarios.nome,
      COALESCE(SUM(palpites.pontos), 0) as total_pontos
    FROM usuarios
    LEFT JOIN palpites 
      ON usuarios.id = palpites.usuario_id
    GROUP BY usuarios.id
    ORDER BY total_pontos DESC
  `, [], (err, rows) => {

    if (err) {
      return res.status(500).json({ error: err.message });
    }

    res.json(rows);
  });
});

router.put('/promover/:id', (req, res) => {
  db.run(
    `UPDATE usuarios SET is_admin = 1 WHERE id = ?`,
    [req.params.id],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      res.json({ message: "Usuário promovido a admin" });
    }
  );
});

router.get('/admin/jogos', verificarAdmin, (req, res) => {

  db.all(`SELECT * FROM jogos ORDER BY data_jogo ASC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json(rows);
  });

});

router.get('/admin/jogos', verificarAdmin, (req, res) => {

  db.all(`SELECT * FROM jogos ORDER BY data_jogo ASC`, [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });

    res.json(rows);
  });

});

router.post('/admin/resultado/:id', (req, res) => {

  const jogoId = req.params.id;
  const { gols_casa, gols_fora } = req.body;

  // Aqui idealmente validar se é admin (se estiver usando JWT)

  db.run(
    `UPDATE jogos SET gols_casa = ?, gols_fora = ? WHERE id = ?`,
    [gols_casa, gols_fora, jogoId],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      if (this.changes === 0) {
        return res.status(404).json({ message: "Jogo não encontrado" });
      }

      res.json({ message: "Resultado atualizado com sucesso" });
    }
  );

  db.all(`
  SELECT 
    palpites.id as palpite_id,
    palpites.gols_casa as palpite_casa,
    palpites.gols_fora as palpite_fora,
    jogos.gols_casa as real_casa,
    jogos.gols_fora as real_fora
  FROM palpites
  JOIN jogos ON jogos.id = palpites.jogo_id
  WHERE jogos.id = ?
`, [jogoId], (err, rows) => {

  rows.forEach(row => {

    let pontos = 0;

    if (
      row.palpite_casa === row.real_casa &&
      row.palpite_fora === row.real_fora
    ) {
      pontos = 3;
    } else {
      const resultadoReal = Math.sign(row.real_casa - row.real_fora);
      const resultadoPalpite = Math.sign(row.palpite_casa - row.palpite_fora);

      if (resultadoReal === resultadoPalpite) {
        pontos = 1;
      }
    }

    db.run(
      `UPDATE palpites SET pontos = ? WHERE id = ?`,
      [pontos, row.palpite_id]
    );
  });

});
});

router.post('/admin/calcular/:jogoId', authMiddleware, verificarAdmin, (req, res) => {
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

module.exports = router;