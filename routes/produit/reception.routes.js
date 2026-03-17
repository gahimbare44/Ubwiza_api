const express = require('express')

const reception_controller = require('../../controllers/Gerer/reception.controller')

const reception_routes = express.Router()
reception_routes.post("/createrecep", reception_controller.createReception)
reception_routes.get("/fetchrecption", reception_controller.findAllReception)
reception_routes.get("/fetch", reception_controller.findAllDetailsreception)
reception_routes.get("/FindlReceptionById/:ID_RECEPTION", reception_controller.FindlReceptionById)
reception_routes.get("/FindListedetailTreception/:ID_RECEPTION", reception_controller.FindListedetailTreception)
reception_routes.post("/InsertMedicdetailsReception", reception_controller.AddproduitInReceptionDetail)
reception_routes.post("/deleteItems", reception_controller.deleteItems)
reception_routes.put("/EditListeDetailsReception/:ID_DETAIL_RECEPTION", reception_controller.EditListeDetailsReception)
reception_routes.get("/receptionnerStock/:ID_RECEPTION", reception_controller.EnvoyerReceptionsStockMp)
reception_routes.get("/AnnulationReception/:ID_RECEPTION", reception_controller.AnnulationReception)
module.exports = reception_routes;


//produit/reception/createrecep
    // findAllReception,
    // deleteItems,
    // findOnereception,
    // updateReception,
//produit/requisition/fetch
//produit/requisition/findOnerequisId

