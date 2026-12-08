require("dotenv").config()
const mongoose = require("mongoose")

const connectDatabase = async () =>{
    if(!process.env.MONGODB_URI){
        throw new Error("MONGODB_URI is missing. Check .env or Render's Environment settings.")
    }

    // Only used if the optional DNS setting is in .env.
    if(process.env.DNS_SERVERS){
        const dns = require("node:dns")
        dns.setServers(
            process.env.DNS_SERVERS.split(",").map((server) => server.trim())
        )
    }

    await mongoose.connect(process.env.MONGODB_URI, {
        dbName: "gamecockguide",
        serverSelectionTimeoutMS: 15000
    })

    console.log("Connected to MongoDB: gamecockguide")
}

module.exports = connectDatabase