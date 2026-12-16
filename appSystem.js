const express = require("express");
const app = express();
const path = require("path");
const portNumber = 7003;
const bodyParser = require("body-parser");

const findTrail = require("./routes/findTrail");
const listTrail = require("./routes/listTrail");
const deleteTrails = require("./routes/deleteTrails");

app.use(bodyParser.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "styles"))); // To use the CSS file in 'styles' folder

app.set("view engine", "ejs");
app.set("views", path.resolve(__dirname, "templates"));

// /*
require("dotenv").config({
    path: path.resolve(__dirname, "credentialsDontPost/.env"),
});
// */


// Routing using express.Router(), as seen in ./routes
app.use("/find-trail", findTrail);
app.use("/list-saved", listTrail);
app.use("/delete", deleteTrails)
app.use("/", (req, res) => res.render("home"));

app.listen(portNumber);
console.log(`main URL http://localhost:${portNumber}/`);