const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const axios = require("axios");

const MONGO_URL = "mongodb://127.0.0.1:27017/travelnest";
main().then(() => {
    console.log("connected to DB");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(MONGO_URL);
}

const initDB = async () => {
    await Listing.deleteMany({});
    
    let listings = [];
    
    for(let obj of initData.data) {
        try {
            let geoResponse = await axios.get(
                `https://nominatim.openstreetmap.org/search?q=${obj.location}&format=json`,
                {
                    headers: {
                        'User-Agent': 'TravelNest/1.0 (demo@gmail.com)'
                    }
                }
            );
            let lat = geoResponse.data[0].lat;
            let lon = geoResponse.data[0].lon;
            listings.push({
                ...obj,
                owner: "69ecf59d9217062a4737464c",
                geometry: {
                    type: "Point",
                    coordinates: [lon, lat]
                }
            });
            // wait 1 second between requests
            await new Promise(resolve => setTimeout(resolve, 1000));
        } catch(err) {
            console.log(`Failed: ${obj.location}`, err.message);
        }
    }
    await Listing.insertMany(listings);
    console.log("data was initialized");
}
initDB();