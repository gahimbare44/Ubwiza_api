const crypto = require('crypto');
const express = require('express');
const MOBILE_APPLICATIONS_IDS = require('../constants/MOBILE_APPLICATIONS_IDS');
const RESPONSE_CODES = require('../constants/RESPONSE_CODES');
const RESPONSE_STATUS = require('../constants/RESPONSE_STATUS');
/**
 * Permet de vérifier si la source de la requete est une application mobile 
 * @author leohab<leohab@inoviatech.com>
 * @date 27/04/2025
 * @param {express.Request} request 
 * @param {express.Response} response 
 * @param {express.NextFunction} next 
 */
const requireMobileApp = async (request, response, next) => {
      var isOk = false
      const accessToken = request.headers['x-access-token']
      if (accessToken) {
            const ids = Object.values(MOBILE_APPLICATIONS_IDS)
            const body = request.body && typeof (request.body) == "object" ? JSON.stringify(request.body) : JSON.stringify({})
            const url = request.originalUrl
            for (let applicationId of ids) {
                  var shasum = crypto.createHash('sha1')
                  const authorizationToken = shasum.update(`${applicationId}${url}`).digest('hex')
                  if (accessToken == authorizationToken) {
                        isOk = true
                        break
                  }
            }
      }
      if (isOk) {
            next();
      } else {
            return response.status(RESPONSE_CODES.UNAUTHORIZED).json({
                  statusCode: RESPONSE_CODES.UNAUTHORIZED,
                  httpStatus: RESPONSE_STATUS.UNAUTHORIZED,
                  message: "UNAUTHORIZED"
            })
      }
};

module.exports = requireMobileApp;