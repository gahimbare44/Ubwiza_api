const express = require('express')
const statutrequis_controller=require('../../controllers/parametre/statut_requis.controller')
const statutrequis_routes = express.Router()
statutrequis_routes.get("/fetchstatutvente", statutrequis_controller.findAll)
statutrequis_routes.get("/findonestatutvente/:IDSTATUT_REQUIS", statutrequis_controller.findOneStatutRequis)
statutrequis_routes.put("/updatestatutvente/:IDSTATUT_REQUIS", statutrequis_controller.updateRequis)

module.exports = statutrequis_routes


// parametre/statutrequis/fetchstatutrequis
// parametre/statutrequis/findonestatutrequis/:IDSTATUT_REQUIS
// parametre/statutrequis/updatestatutrequis/:IDSTATUT_REQUIS