const express = require('express')
const uniteMesure_controller=require('../../controllers/produit/uniteMesure.controller')
const uniteMesure_routes = express.Router()
uniteMesure_routes.post("/create", uniteMesure_controller.createUniteMesure)
uniteMesure_routes.get("/fetch", uniteMesure_controller.findAllUniteMesure)
uniteMesure_routes.post("/detele_uniteMesure", uniteMesure_controller.deleteUniteMesure)
uniteMesure_routes.put("/update/:ID_UNITM", uniteMesure_controller.updateUniteMesure)
uniteMesure_routes.get("/find/:ID_UNITM", uniteMesure_controller.findOneUniteMesure)
module.exports = uniteMesure_routes;
