const express = require('express');
const router = express.Router();

const mongoose = require("mongoose");
const Trail = require("../models/Trail");

const path = require('path');
const { diff } = require('util');


// Setting full list as the default
router.get("/", (req, res) => res.redirect("/delete/all"));

router.get("/all", async (req, res) => {
    try {
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
        await Trail.deleteMany({});

        res.render("status", { status: "<h2>Full collection deleted.</h2>"})
    } catch (err) {
        res.render("status", { status: "<h2>An error has occured.</h2>" });
        console.error(err);
    }
});

router.get("/by-difficulty", (req, res) => res.render("byDifficultyDelete"));
router.post("/by-difficulty", async (req, res) => {
    try {
        const difficulty = req.body.difficulty;
        await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
        await Trail.deleteMany({ difficulty: difficulty });

        res.render("status", { status: `<h2>${difficulty} trails in collection deleted.</h2>`})
    } catch (err) {
        res.render("status", { status: "<h2>An error has occured.</h2>" });
        console.error(err);
    }
});

router.get("/style.css", (req, res) => res.sendFile(path.join(__dirname, "../styles/style.css")))

module.exports = router