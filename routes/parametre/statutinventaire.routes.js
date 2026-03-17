const express = require('express')
const statutinventaire_controller=require('../../controllers/parametre/statut_inventaire.controller')
const statutinventaire_routes = express.Router()
statutinventaire_routes.get("/fetchstatutinventaire", statutinventaire_controller.findAll)
statutinventaire_routes.get("/findonestatutinventaire/:IDSTATUT_INVENTAIRE", statutinventaire_controller.findOneStInvenatire)
statutinventaire_routes.put("/updatestatutinventaire/:IDSTATUT_INVENTAIRE", statutinventaire_controller.updateInventaire)

module.exports = statutinventaire_routes


// parametre/statutinventaire/fetchstatutinventaire
// parametre/statutinventaire/findonestatutinventaire/:IDSTATUT_INVENTAIRE
// parametre/statutinventaire/updatestatutinventaire/:IDSTATUT_INVENTAIRE