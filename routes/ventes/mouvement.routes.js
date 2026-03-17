const express = require('express')
const muvements_controller = require('../../controllers/mouvement/mouvement.controller')
const mouvements_routes = express.Router()

mouvements_routes.get("/fetch", muvements_controller.findAllMouvementstock)
mouvements_routes.post("/create", muvements_controller.createMouvement)

module.exports = mouvements_routes;
//ventes/mouvements/fetch
//ventes/mouvements/create