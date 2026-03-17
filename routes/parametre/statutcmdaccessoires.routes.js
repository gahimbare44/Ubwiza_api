
const express = require('express')
const statutcmdaccessoiress_controller = require('../../controllers/parametre/statut_cmdaccessoires.controller')

const statutcmdaccessoires_routes = express.Router()

statutcmdaccessoires_routes.get("/fetchstatutcmdaccessoires", statutcmdaccessoiress_controller.findAll)
statutcmdaccessoires_routes.get("/findonestatutcmdaccessoires/:IDSTATUT_CMD_ACCESSOIRES", statutcmdaccessoiress_controller.findOneCmdeaccess)
statutcmdaccessoires_routes.put("/updatestatutcmdaccessoires/:IDSTATUT_CMD_ACCESSOIRES", statutcmdaccessoiress_controller.updateCmdeaccess)

module.exports =statutcmdaccessoires_routes ;









// parametre/statutcmdesmedicts/fetchstatutcmdemedicts
// parametre/statutcmdesmedicts/findonestatutcmdemedicts/:IDSTATUT_CMDMEDTS
// parametre/statutcmdesmedicts/updatestatutcmdemedicts/:IDSTATUT_CMDMEDTS