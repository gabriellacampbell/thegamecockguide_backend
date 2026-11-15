const express = require("express")
const cors = require("cors")
const path = require("path")
const multer = require("multer")
const Joi = require("joi")
const fs = require("fs")

const app = express()

app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, "public")))

const storage = multer.diskStorage({
    destination: (req, file, cb) =>{
        cb(null, path.join(__dirname, "public/images"))
    },
    filename: (req, file, cb) =>{
        cb(null, Date.now() + "-" + path.basename(file.originalname))
    }
})

const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024
    },
    fileFilter: (req, file, cb) =>{
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ]

        if(allowedTypes.includes(file.mimetype)){
            cb(null, true)
        } else {
            cb(new Error("Please choose a JPG, PNG, or WebP image."))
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
    res.json(bars);
})

const activities = [
    {
        _id: 1,
        name: "Riverbanks Zoo & Gardens",
        image: "/images/activity1.jpg",
        description: "See thousands of animals, explore botanical gardens, and enjoy family-friendly exhibits near downtown Columbia.",
        link: "https://www.riverbanks.org/"
    },
    {
        _id: 2,
        name: "South Carolina State Museum",
        image: "/images/activity2.jpg",
        description: "Explore South Carolina’s art, history, natural history, and science across four floors of exhibits.",
        link: "https://scmuseum.org/"
    },
    {
        _id: 3,
        name: "Congaree National Park",
        image: "/images/activity4.jpg",
        description: "Hike through old-growth forest, walk the boardwalk, or paddle through one of South Carolina’s most beautiful natural areas.",
        link: "https://www.nps.gov/cong/index.htm"
    },
    {
        _id: 4,
        name: "Columbia Museum of Art",
        image: "/images/activity3.jpg",
        description: "View international art, rotating exhibitions, and creative programs in the heart of downtown.",
        link: "https://www.columbiamuseum.org/"
    },
    {
        _id: 5,
        name: "Soda City Market",
        image: "/images/activity5.jpeg",
        description: "Spend a Saturday morning browsing local food, art, crafts, and produce on Main Street.",
        link: "https://sodacitysc.com/"
    },
    {
        _id: 6,
        name: "Riverfront Park",
        image: "/images/activity6.jpg",
        description: "Walk, run, or bike beside the Columbia Canal and Congaree River while enjoying river views and local history.",
        link: "https://parksandrec.columbiasc.gov/riverfront-parks/"
    },
    {
        _id: 7,
        name: "EdVenture Children’s Museum",
        image: "/images/activity7.jpg",
        description: "Kids can learn through hands-on exhibits, imaginative play, and interactive science activities.",
        link: "https://edventure.org/"
    },
    {
        _id: 8,
        name: "Historic Columbia",
        image: "/images/activity8.webp",
        description: "Take a guided tour of preserved homes and gardens to learn about Columbia’s past.",
        link: "https://www.historiccolumbia.org/"
    },
    {
        _id: 9,
        name: "Columbia Fireflies Baseball",
        image: "/images/activity9.webp",
        description: "Catch a fun minor-league baseball game at Segra Park during the season.",
        link: "https://www.mlb.com/milb/columbia"
    }
]

app.get("/api/activities", (req, res) =>{
    res.json(activities)
})

const validateActivity = (activity) =>{
    const schema = Joi.object({
        name: Joi.string().trim().min(3).max(80).required(),
        description: Joi.string().trim().min(10).max(1000).required(),
        link: Joi.string().trim().uri({
            scheme: ["http", "https"]
        }).max(2050).required()
    }).required()

    return schema.validate(activity)
}

let nextActivityId = activities.length + 1

app.post("/api/activities", upload.single("img"), (req, res) =>{

    const result = validateActivity(req.body)
    if(result.error){
        if(req.file){
            fs.unlink(req.file.path, (err) =>{
                if(err){
                    console.error("Could not remove unused image:", err)
                }
            })
        }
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

    const activity = {
        _id: nextActivityId,
        name: result.value.name,
        description: result.value.description,
        link: result.value.link,
        image: "/images/" + req.file.filename
    }
    nextActivityId = nextActivityId + 1
    activities.push(activity)

    res.status(201).json(activity)
})

app.use((err, req, res, next) =>{
    if(err.code === "LIMIT_FILE_SIZE"){
        res.status(400).json({
            message: "Your image must be 5 MB or smaller."
        })
        return
    }

    res.status(400).json({
        message: err.message
    })
})

const port = process.env.PORT || 3001;

app.listen(port, "0.0.0.0", () =>{
    console.log("Server running on port " + port);
})