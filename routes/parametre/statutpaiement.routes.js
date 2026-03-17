const express = require('express')
const statutpaiement_controller=require('../../controllers/parametre/statut_paiement.controller')
const statutpaiement_routes = express.Router()
statutpaiement_routes.get("/fetchstatutpaiement", statutpaiement_controller.findAll)
statutpaiement_routes.get("/findonestatutpaiement/:ID_STATUT_PAIEMENT", statutpaiement_controller.findonestatut_paiement)
statutpaiement_routes.put("/updatestatutpaiement/:ID_STATUT_PAIEMENT", statutpaiement_controller.updatestatutPaiement)

module.exports = statutpaiement_routes




// parametre/statutpaiement/fetchstatutpaiement
// parametre/statutpaiement/findonestatutpaiement/:ID_STATUT_PAIEMENT 
// parametre/statutpaiement/updatestatutpaiement/:ID_STATUT_PAIEMENT 