const express = require('express')
const ventes_controller = require('../../controllers/ventes/ventes.controller')
const ventes_routes = express.Router()

ventes_routes.get("/fetch", ventes_controller.findAllVentes)
ventes_routes.post("/create",ventes_controller.genereruneVente)
ventes_routes.get("/fetchOneVentes/:ID_VENTE", ventes_controller.findOneVentes)
ventes_routes.post("/addDetailVentes", ventes_controller.AddproduitInVenteDetail)
ventes_routes.get("/envoyerPaiement/:ID_VENTE",ventes_controller.EnvoyerPaiement)
ventes_routes.get("/fetchDetailsByVentes/:ID_VENTE", ventes_controller.FindDetailsByVente)
ventes_routes.post("/deleteListeDetailVente", ventes_controller.deleteItems)
ventes_routes.put("/editDetailVente/:ID_DETAIL_VENTE", ventes_controller.EditListeDetailsVente)
ventes_routes.get("/envoyerPaiement/:ID_VENTE",ventes_controller.EnvoyerPaiement)
ventes_routes.get("/fetchDetailsVentes", ventes_controller.findAllDetailVente)


module.exports = ventes_routes;