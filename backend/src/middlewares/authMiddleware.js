const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader)
    return res.status(401).json({ error: 'Token não fornecido' });

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // 👇 CORREÇÃO AQUI
    req.user = {
      id: decoded.id,
      is_admin: decoded.is_admin
    };

    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido' });
  }
};