const express = require('express')

const fournisseurs_controller = require('../../controllers/produit/fournisseur.controller')

const fournisseurs_routes = express.Router()
fournisseurs_routes.post("/createfourni", fournisseurs_controller.createFournisseur)
fournisseurs_routes.get("/fetchfourni", fournisseurs_controller.findAll)
fournisseurs_routes.get("/findfourni/:ID_FOURNISSEUR", fournisseurs_controller.findOnefournisseur)
fournisseurs_routes.post("/detelefourni", fournisseurs_controller.deleteItems)
fournisseurs_routes.put("/updatefourni/:ID_FOURNISSEUR", fournisseurs_controller.updatefournisseur)
fournisseurs_routes.put("/changestatus/:ID_FOURNISSEUR", fournisseurs_controller.change_status)
module.exports = fournisseurs_routes;


//gerer/fournisseurs/createfourni
//gerer/fournisseurs/fetchfourni
//gerer/fournisseurs/findfourni/:ID_FOURNISSEUR
//gerer/fournisseurs/detelefourni
//gerer/fournisseurs/updatefourni/:ID_FOURNISSEUR
//gerer/fournisseurs/changestatus/:ID_FOURNISSEUR

