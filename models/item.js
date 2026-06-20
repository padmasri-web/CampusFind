const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true
    },

    type: {
        type: String,
        enum: ["lost", "found"],
        required: true
    },

    category: {
        type: String,
        required: true
    },

    description: {
        type: String,
        required: true
    },

    location: {
        type: String,
        required: true
    },

    itemDate: {
        type: Date,
        required: true
    },

    contactName: {
        type: String,
        required: true
    },

    contactPhone: {
        type: String,
        required: true
    },

    contactEmail: {
        type: String
    },

    imageUrl: {
        type: String
    },
    postedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    status: {
        type: String,
        enum: ["open", "accepted", "returned"],
        default: "open"
    },
    imageFilename: {
        type: String,
        default: ""
    }

}, { timestamps: true });

module.exports = mongoose.model("Item", itemSchema);