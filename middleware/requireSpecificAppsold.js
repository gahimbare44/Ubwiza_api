const express = require("express")
const dotenv = require("dotenv")
const RESPONSE_CODES = require("../constants/RESPONSE_CODES")
const RESPONSE_STATUS = require("../constants/RESPONSE_STATUS")
dotenv.config()

const ONLINE_ORIGINS = ["https://mubleco.inoviastore.inoviatech.com"]
const LOCALE_ORIGINS = process.env.NODE_ENV == "local" ? ["http://localhost:4100"] : []
const ALLOWED_ORIGINS = [...ONLINE_ORIGINS, ...LOCALE_ORIGINS]

/**
 * Permet de bloquer les applications web non autorises a acceder a notre backend
 * Autorise les applications mobiles (React Native) qui n'envoient pas d'Origin
 * @author leohab <leohab@inoviatech.com>
 * @date 04/02/2024
 * @param {express.Request} req 
 * @param {express.Response} res 
 * @param {express.NextFunction} next 
 */
const requireSpecificApps = (req, res, next) => {
  const requestingOrigin = req.get("Origin");
  
  // ✅ Autoriser la route de login sans vérification d'origine
  if (req.path === '/auth/login') {
    return next();
  }
  
  // ✅ Autoriser les requêtes sans Origin (applications mobiles React Native)
  // Les apps mobiles natives n'envoient généralement pas d'en-tête Origin
  if (!requestingOrigin) {
    return next();
  }
  
  // ✅ Vérifier si l'origine est dans la liste autorisée
  if (ALLOWED_ORIGINS.includes(requestingOrigin)) {
    return next();
  }
  
  // ❌ Bloquer les autres origines
  return res.status(RESPONSE_CODES.UNAUTHORIZED).json({
    statusCode: RESPONSE_CODES.UNAUTHORIZED,
    httpStatus: RESPONSE_STATUS.UNAUTHORIZED,
    message: "UNAUTHORIZED"
  })
}

module.exports = {
  requireSpecificApps,
  ALLOWED_ORIGINS
}