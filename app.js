const connectDatabase = require("./database")
const express = require("express")
const cors = require("cors")
const path = require("path")
const multer = require("multer")
const Joi = require("joi")
const fs = require("fs")
const {randomUUID} = require("crypto")
const Activity = require("./models/Activity")

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))

const imageDirectory = path.join(__dirname, "public/images")
fs.mkdirSync(imageDirectory, {recursive: true})

const imageTypes = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp"
}

const storage = multer.diskStorage({
    destination: (req, file, cb) =>{
        cb(null, imageDirectory)
    },
    filename: (req, file, cb) =>{
        cb(null, "upload-" + randomUUID() + imageTypes[file.mimetype])
    }
})

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) =>{
        if(Object.hasOwn(imageTypes, file.mimetype)){
            cb(null, true)
        } else {
            const error = new Error("Please choose a JPG, PNG, or WebP image.")
            error.status = 400
            cb(error)
        }
    }
})

const bars = [
    {
        _id: 1,
        name: "The Tin Roof",
        img_name: "images/tinroof.jpg",
        location: "1022 Senate Street, Columbia, SC",
        type: "Live music bar",
        description: "A casual spot for food, drinks, and live music.",
        link: "https://tinroofcolumbia.com/"
    },
    {
        _id: 2,
        name: "Luckys",
        img_name: "images/luckys.jpg",
        location: "2100 Devine St, Columbia, SC",
        type: "College nightlife bar",
        description: "A popular Five Points stop for students looking for a lively night out.",
        link: "https://www.instagram.com/explore/locations/1873726529509721/luckys-of-columbia/?hl=en"
    },
    {
        _id: 3,
        name: "Chicken on a Stick",
        img_name: "images/chicken.jpg",
        location: "724 Harden St, Columbia, SC",
        type: "Bar and grill",
        description: "A casual Five Points spot known for chicken on a stick, drinks, and late-night food.",
        link: "https://www.chickenonastickcola.com/"
    },
    {
        _id: 4,
        name: "Jakes",
        img_name: "images/jakes.jpg",
        location: "2112 Devine St, Columbia, SC",
        type: "Neighborhood bar and grill",
        description: "A relaxed Five Points bar with craft beer, bar food, and a dog-friendly patio.",
        link: "https://jakesofcolumbia.com/"
    },
    {
        _id: 5,
        name: "Social",
        img_name: "images/social.jpg",
        location: "632 Harden St, Columbia, SC",
        type: "Sports bar and entertainment venue",
        description: "A Gamecock-owned Five Points venue for food, drinks, sports, music, and nightlife.",
        link: "https://5pointssocial.com/"
    },
    {
        _id: 6,
        name: "Group Therapy",
        img_name: "images/group.jpg",
        location: "2107 Greene St, Columbia, SC",
        type: "Neighborhood nightlife bar",
        description: "A longtime Five Points bar with a casual setting for drinks and nights out with friends.",
        link: "https://www.instagram.com/grouptherapy5points/?hl=en"
    },
    {
        _id: 7,
        name: "Saloon",
        img_name: "images/saloon.jpg",
        location: "812 Harden St, Columbia, SC",
        type: "Late-night bar",
        description: "A lively Five Points bar that is a popular stop for students and groups.",
        link: "https://www.instagram.com/mooseheadsaloon/?hl=en"
    },
    {
        _id: 8,
        name: "The Salty Nut",
        img_name: "images/salty.jpg",
        location: "2000A Greene St, Columbia, SC",
        type: "Restaurant and bar",
        description: "A relaxed Five Points restaurant and bar near campus with food, drinks, and outdoor seating.",
        link: "https://www.saltynut.com/"
    }
]

app.get("/api/bars", (req, res) =>{
    res.json(bars)
})

const validateActivity = (activity) =>{
    const schema = Joi.object({
        name: Joi.string().trim().min(3).max(80).required(),
        description: Joi.string().trim().min(10).max(1000).required(),
        link: Joi.string().trim().uri({
            scheme: ["http", "https"]
        }).max(2048).required()
    }).required()

    return schema.validate(activity)
}

// MongoDB IDs are 24-character hexadecimal strings.
const validateActivityId = (req, res, next) =>{
    const schema = Joi.string().hex().length(24).required()
    const result = schema.validate(req.params.id)

    if(result.error){
        res.status(400).json({
            message: "Please provide a valid activity ID."
        })
        return
    }

    next()
}

const removeUnusedImage = async (file) =>{
    if(file){
        try {
            await fs.promises.unlink(file.path)
        } catch(error) {
            if(error.code !== "ENOENT"){
                console.error("Could not remove unused image:", error.message)
            }
        }
    }
}

app.get("/api/activities", async (req, res) =>{
    try {
        const activities = await Activity.find().sort({_id: 1})
        res.status(200).json(activities)
    } catch(error) {
        console.error("Could not load activities:", error.message)

        res.status(500).json({
            message: "Activities could not be loaded. Please try again."
        })
    }
})

app.post("/api/activities", upload.single("img"), async (req, res) =>{
    const result = validateActivity(req.body)

    if(result.error){
        await removeUnusedImage(req.file)

        res.status(400).json({
            message: result.error.details[0].message
        })
        return
    }

    if(!req.file){
        res.status(400).json({
            message: "Please choose an activity image."
        })
        return
    }

    try {
        const activity = await Activity.create({
            name: result.value.name,
            description: result.value.description,
            link: result.value.link,
            image: "/images/" + req.file.filename
        })

        res.status(201).json(activity)
    } catch(error) {
        await removeUnusedImage(req.file)
        console.error("Could not add activity:", error.message)

        res.status(500).json({
            message: "The activity could not be added. Please try again."
        })
    }
})

app.put("/api/activities/:id", validateActivityId, upload.single("img"), async (req, res) =>{
    const result = validateActivity(req.body)

    if(result.error){
        await removeUnusedImage(req.file)

        res.status(400).json({
            message: result.error.details[0].message
        })
        return
    }

    const changes = {
        name: result.value.name,
        description: result.value.description,
        link: result.value.link
    }

    // Keep the existing picture unless a replacement was uploaded.
    if(req.file){
        changes.image = "/images/" + req.file.filename
    }

    try {
        const activity = await Activity.findByIdAndUpdate(
            req.params.id,
            {$set: changes},
            {returnDocument: "after", runValidators: true}
        )

        if(!activity){
            await removeUnusedImage(req.file)

            res.status(404).json({
                message: "Activity not found."
            })
            return
        }

        res.status(200).json(activity)
    } catch(error) {
        await removeUnusedImage(req.file)
        console.error("Could not update activity:", error.message)

        res.status(500).json({
            message: "The activity could not be updated. Please try again."
        })
    }
})

app.delete("/api/activities/:id", validateActivityId, async (req, res) =>{
    try {
        const activity = await Activity.findByIdAndDelete(req.params.id)

        if(!activity){
            res.status(404).json({
                message: "Activity not found."
            })
            return
        }

        res.status(200).json({
            message: "Activity deleted successfully.",
            _id: activity._id
        })
    } catch(error) {
        console.error("Could not delete activity:", error.message)

        res.status(500).json({
            message: "The activity could not be deleted. Please try again."
        })
    }
})

app.use((err, req, res, next) =>{
    if(err.code === "LIMIT_FILE_SIZE"){
        res.status(400).json({
            message: "Your image must be 5 MB or smaller."
        })
        return
    }

    if(err instanceof multer.MulterError || err.status === 400){
        res.status(400).json({
            message: err.message
        })
        return
    }

    console.error("Server error:", err.message)

    res.status(500).json({
        message: "A server error occurred. Please try again."
    })
})

const startServer = async () =>{
    await connectDatabase()

    const port = process.env.PORT || 3001

    const server = app.listen(port, "0.0.0.0", () =>{
        console.log("Server running on port " + port)
    })

    server.on("error", (error) =>{
        console.error("Could not start server:", error.message)
        process.exitCode = 1
        require("mongoose").disconnect()
    })
}

if(require.main === module){
    startServer().catch((error) =>{
        console.error("Could not connect to MongoDB:", error.message)
        process.exitCode = 1
        require("mongoose").disconnect()
    })
}

module.exports = app