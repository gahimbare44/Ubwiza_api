const express = require('express')
const tableaubord_controller=require('../../controllers/rapport/tableaubord.controllers')
const tableaubord_routes = express.Router()

tableaubord_routes.get("/findCoutRevenuProfitDette", tableaubord_controller.findCoutRevenuProfitDette)
tableaubord_routes.get("/revenuDaysWeksMothsYear", tableaubord_controller.revenuDaysWeksMothsYear)
tableaubord_routes.get("/rapportRevenuParWeeks", tableaubord_controller.rapportRevenuParWeeks)
tableaubord_routes.get("/rapportRevenuParMois", tableaubord_controller.rapportRevenuParMois)
tableaubord_routes.get("/revenutotalparAnnee", tableaubord_controller.revenutotalparAnnee)
tableaubord_routes.get("/revenuDuMoisDernier", tableaubord_controller.revenuDuMoisDernier)
tableaubord_routes.get("/revenutDuMoisEncours", tableaubord_controller.revenutDuMoisEncours)
tableaubord_routes.get("/rapportRECOUVRRevenuDette", tableaubord_controller.rapportRECOUVRRevenuDette)
tableaubord_routes.get("/top5Fournisseurs", tableaubord_controller.top5Fournisseurs)
tableaubord_routes.get("/top10Accessoires", tableaubord_controller.top10Medicaments)
module.exports = tableaubord_routes;

// rapport/dashbord/top10Accessoires


//rapport/dashbord/revenuDuMoisDernier
//rapport/dashbord/revenutDuMoisEncours
//rapport/dashbord/ventetypemedicament
//rapport/dashbord/top5Fournisseurs
//rapport/dashbord/top10Medicaments
//rapport/dashbord/counterMedicameconst express = require('express')

