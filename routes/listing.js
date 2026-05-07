const express= require("express");
const router= express.Router();
const wrapAsync=require("../utils/wrapAsync.js");
const Listing = require("../models/listing");
const {isLoggedIn,isOwner,validateListing} = require("../middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require('multer')
const {storage}= require("../cloudconfig.js");
const upload = multer({storage})

//Index route ///create Route
router
.route("/")
.get(wrapAsync(listingController.index))
.post(
    isLoggedIn,
     upload.single('image'),
     validateListing,
    wrapAsync(listingController.createListing)
);

// New Route
router.get("/new", isLoggedIn,listingController.renderNewForm);

router.route("/:id")
.get(wrapAsync(listingController.ShowListing))/// Show Route
.put(
    isLoggedIn,isOwner,
    upload.single('image'),
    validateListing,
    wrapAsync(listingController.updateListing))//Update Route
.delete(
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.destroyListing));//Delete Route

//Edit Route
router.get("/:id/edit",
    isLoggedIn,
    isOwner,
    wrapAsync(listingController.renderEditForm))

module.exports=router;
