const express = require('express')
// const client_route = require('./Clients.routes')
const clients_route=require('./clients.routes')

const clientsRouter = express.Router()
clientsRouter.use('/clients', clients_route)
module.exports = clientsRouter