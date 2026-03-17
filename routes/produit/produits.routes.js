const express = require('express')
const produit_controller=require('../../controllers/produit/produits.controller')
const produits_routes = express.Router()
produits_routes.post("/create", produit_controller.createProduits)
produits_routes.get("/fetch", produit_controller.findAllProduits)
produits_routes.put("/update/:ID_PRODUITS", produit_controller.updateProduits)
produits_routes.put("/updateProduit/:ID_PRODUITS", produit_controller.updateProduitsMobile)
produits_routes.get("/find/:ID_PRODUITS", produit_controller.findOneProduits)
produits_routes.put("/toggle_etat/:ID_PRODUITS", produit_controller.change_status)
module.exports = produits_routes;
//produit/produits/updateProduit