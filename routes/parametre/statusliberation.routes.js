const express = require('express')
const status_liberation_controller=require('../../controllers/parametre/status_liberation.controller')
const statusliberation_routes = express.Router()
statusliberation_routes.get("/fetch", status_liberation_controller.findAll)
statusliberation_routes.get("/findOneStLiberation/:ID_STATUS_LIBERATION", status_liberation_controller.findOneStLiberation)
statusliberation_routes.put("/updateStatus_liberation/:ID_STATUS_LIBERATION", status_liberation_controller.updateStatus_liberation)

module.exports = statusliberation_routes


// parametre/statutinventaire/fetchstatutinventaire
// parametre/statutinventaire/findonestatutinventaire/:IDSTATUT_INVENTAIRE
// parametre/statutinventaire/updatestatutinventaire/:IDSTATUT_INVENTAIRE