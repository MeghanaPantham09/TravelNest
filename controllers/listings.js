const Listing = require("../models/listing");
const axios = require("axios");

module.exports.index = async (req, res) => {
    const { category,search } = req.query;
    let filter={};
    if(category){
        filter.category=category;
    }
    if(search){
        filter.title={$regex:search,$options:"i"};
    }
    const allListings = await Listing.find(filter);
    
    if ((category || search) && allListings.length === 0) {
    return res.render("listings/noMatch.ejs");
}
    res.render("listings/index.ejs", { allListings });
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.ShowListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: { path: "author" }
        })
        .populate("owner");
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs", { listing });
};

module.exports.createListing = async (req, res) => {
    let url = req.file.path;
    let filename = req.file.filename;

    let location = req.body.listing.location;

    let lat = 0;
    let lon = 0;

    try {
        let geoResponse = await axios.get(
            `https://nominatim.openstreetmap.org/search?q=${location}&format=json`
        );
        if (geoResponse.data && geoResponse.data.length > 0) {
            lat = geoResponse.data[0].lat;
            lon = geoResponse.data[0].lon;
        }
    } catch (err) {
        console.log("Geocoding failed:", err.message);
    }

    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image = { url, filename };
    newListing.geometry = {
        type: "Point",
        coordinates: [lon, lat]
    };

    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
};

module.exports.renderEditForm = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("w=800", "w=250");
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");

    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    console.log("UPDATE BODY:", req.body.listing);
    
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, { new: true });

    // update geocoding
    try {
        let location = req.body.listing.location;
        let geoResponse = await axios.get(
            `https://nominatim.openstreetmap.org/search?q=${location}&format=json`
        );
        if (geoResponse.data && geoResponse.data.length > 0) {
            listing.geometry = {
                type: "Point",
                coordinates: [geoResponse.data[0].lon, geoResponse.data[0].lat]
            };
            await listing.save();
        }
    } catch (err) {
        console.log("Geocoding failed:", err.message);
    }

    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated");
    res.redirect(`/listings/${id}`);
};

module.exports.destroyListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);
    req.flash("deleted", "Listing deleted!");
    res.redirect("/listings");
};