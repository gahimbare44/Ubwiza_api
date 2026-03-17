const express = require('express');

const statutreception_routes = require("./statutreception.routes");
const categories_routes = require("./categories.routes");
const statut_requis_routes = require("./statut_requis.routes");
const fournisseurs_routes = require('./fournisseurs.routes');
const uniteMesure_routes = require('./uniteMesure.routes');
const produits_routes = require('./produits.routes');
const reception_routes = require('./reception.routes');


const produitRouter = express.Router();

produitRouter.use("/statutreception" , statutreception_routes);
produitRouter.use("/fournisseurs", fournisseurs_routes);
produitRouter.use("/reception", reception_routes);
produitRouter.use("/produits", produits_routes);
produitRouter.use("/unite", uniteMesure_routes);
produitRouter.use("/statut_requis", statut_requis_routes);
produitRouter.use("/categories", categories_routes);

module.exports = produitRouter;

