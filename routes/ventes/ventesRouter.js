const express = require('express');
const ventes_routes = require('./ventes.routes');
const paiements_routes = require('./paiements.routes');
const mouvements_routes = require('./mouvement.routes');




const ventesRouter = express.Router();

ventesRouter.use("/ventes", ventes_routes);
ventesRouter.use("/paiements", paiements_routes);
ventesRouter.use("/mouvements", mouvements_routes);

module.exports = ventesRouter;

//ventes/paiements