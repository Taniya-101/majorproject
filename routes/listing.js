const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js"); // require wrapAsync.js to error handling
// const ExpressError = require("../utils/ExpressError.js");
// const{ listingSchema } = require("../schema.js");
const Listing = require("../models/listing.js"); // accessing listing.js in app.js
const { isLoggedIn, isOwned, validateListing } = require("../middleware.js");

const listingController = require("../controllers/listings.js");

const multer = require('multer');

const {storage} = require("../cloudConfig.js");
const upload = multer({ storage });

//Index and Create Route
router
    .route("/")
    .get( wrapAsync(listingController.index))
    .post(
        isLoggedIn, 
        upload.single('listing[image]'),
        validateListing, 
        wrapAsync(listingController.createListing)
    );
    

//NEW ROUTE
router.get("/new", isLoggedIn, listingController.renderNewForm);

//Show route, update route, delete route
router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put( 
        isLoggedIn, 
        isOwned,
        upload.single("listing[image]"),
        validateListing,
        wrapAsync(listingController.updateListing))
    .delete(
        isLoggedIn,
        isOwned,  
        wrapAsync(listingController.destroyListing)
)





// SHOW ROUTE
router;


// EDIT ROUTE
router.get("/:id/edit",
    isLoggedIn,
    isOwned, 
    wrapAsync(listingController.renderEditForm));

//Update Route
router;

//DELETE Route
router;

module.exports  = router;
