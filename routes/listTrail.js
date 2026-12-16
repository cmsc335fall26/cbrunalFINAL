const express = require('express');
const router = express.Router();

const mongoose = require("mongoose");
const Trail = require("../models/Trail");

const path = require('path');


function listTrails(trails) {
    if (!trails.length) {
        return "<h2>No trails found.</h2>";
    }

    let message = "<ol>";
    trails.forEach(trail => {
        console.log(trail)
        message += "<li>";
        message += `<h2>${trail.name} (${trail.difficulty})</h2>`;

        message += "<ul>";
        message += `<li>${trail.city}, ${trail.region}</li>`
        message += `<li>Rating: ${trail.rating}/5</li>`
        message += `<li>Length: ${trail.length} mi.</li>`;
        message += `<li>${trail.url}`
        message += "</ul>";

        message += "</li>";
    });
    message += "</ol>";

    return message;
}

// Setting full list as the default
router.get("/", (req, res) => res.redirect("list-saved/all"));

router.get("/all", async (req, res) => {
    try {
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
        const trails = await Trail.find({});

        res.render("status", { status: listTrails(trails) });
    } catch (err) {
        res.render("status", { status: "<h2>An error has occured.</h2>" });
        console.error(err);
    }
});

router.get("/by-difficulty", (req, res) => res.render("byDifficultyList"));
router.post("/by-difficulty", async (req, res) => {
    try {
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
        const trails = await Trail.find({ difficulty: req.body.difficulty });

        res.render("status", { status: listTrails(trails) });
    } catch (err) {
        res.render("status", { status: "<h2>An error has occured.</h2>" });
        console.error(err);
    }
})

router.get("/style.css", (req, res) => res.sendFile(path.join(__dirname, "../styles/style.css")))


module.exports = router