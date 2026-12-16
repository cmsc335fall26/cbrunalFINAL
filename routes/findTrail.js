const express = require('express');
const router = express.Router();

const mongoose = require("mongoose");
const Trail = require("../models/Trail");

const https = require("https");
const path = require('path');


// Set finding trails by city as the default
router.get("/", (req, res) => res.redirect("/find-trail/city"));

router.get("/city", (req, res) => res.render("findTrailByCity"));
router.post("/city", (req, res) => {
    const city = req.body.cityName;
    const state = req.body.stateAbbrev;

    const weatherUrl = `https://api.weatherbit.io/v2.0/current?key=5be981bf00844ca09f1644f64ad9da7a&city=${city}%2C${state}&country=US&units=I`;

    https.get(weatherUrl, (httpsRes) => {
        let raw = "";
        httpsRes.on("data", (chunk) => { raw += chunk; });
        httpsRes.on("end", async () => {
            const weatherJson = JSON.parse(raw);
            console.log(JSON.stringify(weatherJson, null, 2));

            if (weatherJson.error) { 
                res.render("status", { status: "<h2>An error has occured.</h2>" }); 
                return;
            }

            const trailUrl = `https://trailapi-trailapi.p.rapidapi.com/trails/explore/?lat=${weatherJson.data[0].lat}&lon=${weatherJson.data[0].lon}`;
            const options = {
                method: 'GET',
                headers: {
                    'x-rapidapi-key': '6c28b299c0msh5386b584173051dp1528f0jsnd30ae01b0a98',
                    'x-rapidapi-host': 'trailapi-trailapi.p.rapidapi.com'
                }
            };

            try {
                const trailRes = await fetch(trailUrl, options);
                const trailData = await trailRes.json();
                
                await mongoose.connect(process.env.MONGO_CONNECTION_STRING);
                let found = false;
                for (let index = 0; index < trailData.results && !found; index++) {
                    const trails = await Trail.find({name: trailData.data[index].name})
                    if (trails.length) {
                        console.log("Searching for trail...");
                    } else {
                        console.log(trailData.data[index]);
                        await Trail.create({
                            name: trailData.data[index].name,
                            url: trailData.data[index].url,
                            length: trailData.data[index].length,
                            difficulty: trailData.data[index].difficulty,
                            rating: trailData.data[index].rating,
                            lat: trailData.data[index].lat,
                            lon: trailData.data[index].lon,
                            city: trailData.data[index].city,
                            region: trailData.data[index].region,
                        });
                        found = true;
                    }
                }

                const variables = { status: "" };
                if (found) {
                    console.log("Trail found!");
                    variables.status = `<h2>Found a trail near ${city}, ${state} and added to collection!</h2>`;
                    if (weatherJson.data[0].uv > 7) {
                        variables.status += "Remember to wear sun protection!<br>"
                    }
                    if (weatherJson.data[0].aqi > 200) {
                        variables.status += "Be careful for the air quality!<br>"
                    }
                    if (weatherJson.data[0].precip > 0) {
                        variables.status += "Look out, forecasts show rain today!<br>";
                    }
                } else {
                    console.log("No trail found.");
                    variables.status = `<h2>No new local trails near ${city}, ${state}, found.</h2>`;
                }

                res.render("status", variables)
            } catch (error) {
                console.error(error);
            }
        });
    }).on("error", (err) => {
        res.render(status, { status: "<h2>An error has occured.</h2>" });
        console.error(err.message);
    });
});

router.get("/style.css", (req, res) => res.sendFile(path.join(__dirname, "../styles/style.css")))

module.exports = router