function verificarAdmin(req, res, next) {

  if (!req.user || req.user.is_admin !== 1) {
    return res.status(403).json({
      message: "Acesso permitido apenas para administradores"
    });
  }

  next();
}

module.exports = verificarAdmin;