const express = require("express");
const tableaubord_routes=require("./tableaudebord.routes")

const dashboardRouter = express.Router();

dashboardRouter.use("/dashbord",tableaubord_routes)

module.exports = dashboardRouter

