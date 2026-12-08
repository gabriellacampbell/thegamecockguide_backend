const connectDatabase = require("./database")
const mongoose = require("mongoose")
const Activity = require("./models/Activity")
const initialActivities = require("./initial-activities.json")

const seedActivities = async () =>{
    try {
        await connectDatabase()

        const count = await Activity.countDocuments()

        if(count > 0){
            console.log("Activities already exist. No records were added or changed.")
            return
        }

        const activities = await Activity.insertMany(initialActivities)

        console.log("Imported " + activities.length + " original activities.")
    } catch(error) {
        console.error("Could not import activities:", error.message)
        process.exitCode = 1
    } finally {
        await mongoose.disconnect()
    }
}

seedActivities()