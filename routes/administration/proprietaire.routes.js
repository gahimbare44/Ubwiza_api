const express = require('express')
const proprietaire_controller=require('../../controllers/administration/proprietaire/proprietaire.controller')
const proprietaire_routes = express.Router()

proprietaire_routes.post('/create',proprietaire_controller.createProprietaire)
proprietaire_routes.get('/fetch',proprietaire_controller.findAll)
proprietaire_routes.get('/findOne/:ID_PROPRIETAIRE',proprietaire_controller.findoneProprietaire)
proprietaire_routes.post('/delete',proprietaire_controller.deleteItems)
proprietaire_routes.put('/updateProprietaire/:ID_PROPRIETAIRE',proprietaire_controller.updateProprietaire)

module.exports = proprietaire_routes


// administration/proprietaire/create
// administration/proprietaire/fetch
// administration/proprietaire/findOne/:ID_PROPRIETAIRE
// administration/proprietaire/delete
// administration/proprietaire/updateProprietaire/:ID_PROPRIETAIRE