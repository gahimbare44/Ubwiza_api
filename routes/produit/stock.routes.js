const express = require('express')
const stock_controller = require('../../controllers/produit/stock.controller')
const stock_routes  = express.Router()

stock_routes.get("/fetchStock", stock_controller.findAllStock)
stock_routes.post("/createStock",stock_controller.CreateStock)
// accessoires_routes.get("/fetch", accessoires_controller.modelliste)
// accessoires_routes.post("/detele_accessoires", accessoires_controller.deleteItems)
// accessoires_routes.put("/update/:ID_ACCESSOIRE", accessoires_controller.updateAccess)
// accessoires_routes.get("/find/:ID_ACCESSOIRE", accessoires_controller.findOneAccess)
module.exports = stock_routes;
 