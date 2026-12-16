const mongoose = require("mongoose");

const trailsSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    url: {
        type: String,
        required: false 
    },
    length: {
        type: Number,
        required: true
    },
    difficulty: {
        type: String,
        default: "Unknown"
    },
    rating: {
        type: Number,
        required: true
    },
    lat: {
        type: Number,
        required: true
    },
    lon: {
        type: Number,
        required: true
    },
    city: {
        type: String,
        required: true
    },
    region: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: false
    }
});

const Trail = mongoose.model("Trail", trailsSchema);
module.exports = Trail;