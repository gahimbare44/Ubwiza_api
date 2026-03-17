const express = require('express')
const clients_controller=require('../../controllers/Gerer/Clients.controller')
const clients_route = express.Router()
clients_route.post("/create", clients_controller.createClient)
clients_route.get("/fetch", clients_controller.findAll)
clients_route.get("/find/:ID_CLIENT", clients_controller.findOneClient)
clients_route.post("/delete_client", clients_controller.deleteItems)
clients_route.put("/update/:ID_CLIENT", clients_controller.updateClient)

module.exports = clients_route;


// client/clients/fetch