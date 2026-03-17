

const requireAuth = (request, response, next) => {
  // Exclure la vérification d'authentification pour la route de connexion (/login)
  if (request.url ==='/login') {
    next();
  } else {
    if (request.userId) {
      next();
    } else {
      response.status(401).json({
        errors: {
          main: "Jeton d'authentification manquant ou invalide",
        },
        authStatus: request.authStatus
      });
    }
  }
};

module.exports = requireAuth;

