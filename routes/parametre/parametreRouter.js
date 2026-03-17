const express = require("express");

const statutinventaire_routes=require('./statutinventaire.routes')
const statutreception_routes=require("./statutreception.routes")
const statutrequis_routes=require("./statutrequis.routes");
const statusliberation_routes = require("./statusliberation.routes");

const statutvente_routes = require("./statutvente.routes");

const statutpaiement_routes = require("./statutpaiement.routes");
const statutcmdaccessoires_routes = require("./statutcmdaccessoires.routes");

const parametreRouter = express.Router();
parametreRouter.use("/statutcmdaccessoires",statutcmdaccessoires_routes)

parametreRouter.use("/statutinventaire", statutinventaire_routes);
parametreRouter.use("/statutreception", statutreception_routes);
parametreRouter.use("/statutrequis", statutrequis_routes);
parametreRouter.use("/statusliberation",statusliberation_routes);

parametreRouter.use("/statutvente",statutvente_routes);

parametreRouter.use("/statutpaiement",statutpaiement_routes);

module.exports = parametreRouter;


