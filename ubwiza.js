// Dans app.js - CORRECTION COMPLÈTE
const express = require("express");
const https = require('https')
const http = require('http')
const fs = require('fs');
const dotenv = require("dotenv");
const path = require("path");
const cors = require("cors");
const ip = require('ip')
const fileUpload = require("express-fileupload");
const RESPONSE_CODES = require("./constants/RESPONSE_CODES");
const RESPONSE_STATUS = require("./constants/RESPONSE_STATUS");
const app = express();
const bindUser = require("./middleware/bindUser");
dotenv.config({ path: path.join(__dirname, "./.env") });

const { Server } = require("socket.io");
const produitRouter=require("./routes/produit/produitRouter");
const administrationRouter = require("./routes/administration/administartionRouter");
const parametreRouter=require("./routes/parametre/parametreRouter");
const clientsRouter = require("./routes/Clients/clientsRouter");
const { ALLOWED_ORIGINS, requireSpecificApps } = require("./middleware/requireSpecificApps");
const requireAuth = require("./middleware/requireAuth");
const dashboardRouter = require("./routes/tableaubord/dashboardRouter");
const ventesRouter = require("./routes/ventes/ventesRouter");

// const corsOptions = {
//   origin: function (origin, callback) {
    
//     if (!origin) {
//       return callback(null, true);
//     }
    
//     // Vérifier les origines autorisées
//     if (ALLOWED_ORIGINS.indexOf(origin) !== -1) {
//       return callback(null, true);
//     } else {
//       return callback(new Error('Not allowed by CORS'));
//     }
//   },
//   credentials: true,
//   optionsSuccessStatus: 200
// };

// app.use(cors(corsOptions)); 
var corsOptions = {
  origin: function (origin, callback) {
            if (!origin || (origin && ALLOWED_ORIGINS.indexOf(origin) !== -1)) {
                      callback(null, true)
            } else {
                      callback(new Error('Not allowed by CORS'))
            }
  }
}

// app.use(cors());
app.use(cors(corsOptions));

app.set('view engine', 'ejs');
app.use(express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json())
app.use(fileUpload());

app.all('*', bindUser)
app.use('/administration', requireSpecificApps, administrationRouter);
app.use('/produit', requireAuth, requireSpecificApps, produitRouter);
app.use('/client', requireAuth, requireSpecificApps, clientsRouter);
app.use("/parametre", requireAuth, requireSpecificApps, parametreRouter)
app.use("/ventes", requireAuth, requireSpecificApps, ventesRouter)
app.use("/rapport", requireSpecificApps, dashboardRouter);


app.all("*", (req, res) => {
  res.status(RESPONSE_CODES.NOT_FOUND).json({
    statusCode: RESPONSE_CODES.NOT_FOUND,
    httpStatus: RESPONSE_STATUS.NOT_FOUND,
    message: "Route non trouvé",
    result: []
  })
});

const port = process.env.PORT || 8000;
const isHttps = false
var server
if (isHttps) {
  var options = {
    key: fs.readFileSync('/var/www/html/api/https/privkey.pem'),
    cert: fs.readFileSync('/var/www/html/api/https/fullchain.pem')
  };
  server = https.createServer(options, app)
} else {
  server = http.createServer(app);
}

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

io.on('connection', (socket) => {
  console.log("Client connecté:", socket.id);

  socket.on('join', (data) => {
    console.log(`User ${data.userId} joined room`);
    socket.join(data.userId);
  });

  socket.on('disconnect', () => {
    console.log("Client déconnecté:", socket.id);
  });
});

server.listen(port, "0.0.0.0", () => {
  console.log(
    `${process.env.NODE_ENV?.toUpperCase() || "DEV"} - Server running at http://${ip.address()}:${port}/`
  );
});