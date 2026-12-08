const mongoose = require("mongoose")

const activitySchema = new mongoose.Schema({
    name: {
        type: String,
        trim: true,
        required: true,
        minlength: 3,
        maxlength: 80
    },
    description: {
        type: String,
        trim: true,
        required: true,
        minlength: 10,
        maxlength: 1000
    },
    link: {
        type: String,
        trim: true,
        required: true,
        maxlength: 2048
    },
    image: {
        type: String,
        required: true
    }
})

const Activity = mongoose.model("Activity", activitySchema)

module.exports = Activity