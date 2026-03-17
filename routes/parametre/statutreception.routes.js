const express = require('express')
const statutreception_controller =require('../../controllers/parametre/statut_reception.controller')

const statutreception_routes = express.Router()

statutreception_routes.get("/fetchstatutreception", statutreception_controller.findAll)
statutreception_routes.get("/findonestatutreception/:IDSTATUT_RECEPTION", statutreception_controller.findOneStatutReception)
statutreception_routes.put("/updatestatutreception/:IDSTATUT_RECEPTION", statutreception_controller.updateReception)


module.exports = statutreception_routes



// parametre/statutreception/fetchstatutreception
// parametre/statutreception/findonestatutreception/:IDSTATUT_RECEPTION
// parametre/statutreception/updatestatutreception/:IDSTATUT_RECEPTION