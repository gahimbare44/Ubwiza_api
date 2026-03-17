const express = require('express')
const ventes_controller = require('../../controllers/paiements/paiements.controller')
const paiements_routes = express.Router()

paiements_routes.get("/fetch", ventes_controller.findAll)
paiements_routes.get("/fetchOnePaiements/:ID_PAIEMENT", ventes_controller.FindOnepayement)
paiements_routes.post("/addDetailPaiements", ventes_controller.FindDetailsByPaiement)
paiements_routes.put("/PayerVentes/:ID_PAIEMENT",ventes_controller.Payercommande)
paiements_routes.get("/fetchDetailsByPaiements/:ID_PAIEMENT", ventes_controller.FindDetailsByPaiement)
paiements_routes.get("/fetchDetailPaiements", ventes_controller.findAllDetailsPaiem)
paiements_routes.post("/createPaiement", ventes_controller.createPaiement)
paiements_routes.post("/createDetailPaiement", ventes_controller.createDetailpaiement)

module.exports = paiements_routes;
//ventes/paiements/createDetailPaiement