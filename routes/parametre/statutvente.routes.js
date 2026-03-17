const express = require('express')
const statutvente_controller=require('../../controllers/parametre/statut_vente.controller')
const statutvente_routes = express.Router()
statutvente_routes.get("/fetchstatutvente", statutvente_controller.findAll)
statutvente_routes.get("/findonestatutvente/:ID_STATUT_VENTE", statutvente_controller.findStatutVente)
statutvente_routes.put("/updatestatutvente/:ID_STATUT_VENTE", statutvente_controller.updatestatutvente)

module.exports = statutvente_routes


// parametre/statutvente/fetchstatutvente
// parametre/statutvente/findonestatutvente/:ID_STATUT_VENTE 
// parametre/statutvente/updatestatutvente/:ID_STATUT_VENTE 