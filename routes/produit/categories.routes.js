const express = require('express')
const marque_controller=require('../../controllers/produit/categories.controller')
const marque_routes = express.Router()
marque_routes.post("/create", marque_controller.createCategories)
marque_routes.get("/fetch", marque_controller.findAllCategories)
marque_routes.post("/detele_categorie", marque_controller.deleteItems)
marque_routes.put("/update/:ID_CATEGORIE", marque_controller.updateAtegorie)
marque_routes.get("/find/:ID_CATEGORIE", marque_controller.findOneCategories)
module.exports = marque_routes;
