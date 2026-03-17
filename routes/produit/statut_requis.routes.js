const express = require('express')
const  statut_requis_controller=require('../../controllers/produit/statut_requis.controller')
const statut_requis_routes = express.Router()
//marque_routes.post("/create", marque_controller.createMarque)
statut_requis_routes.get("/fetch", statut_requis_controller.findAllStatutre)
//marque_routes.post("/detele_marque", marque_controller.deleteItems)
statut_requis_routes.put("/update/:IDSTATUT_REQUIS",statut_requis_controller.updateStatutre)
statut_requis_routes.get("/find/:IDSTATUT_REQUIS", statut_requis_controller.findOneStatutre)
module.exports = statut_requis_routes;
