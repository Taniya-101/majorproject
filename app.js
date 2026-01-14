if (process.env.NODE_ENV != "production") {
    require("dotenv").config();
}

// console.log(process.env.SECRET);

// basic code setup
const express = require("express");
const app = express();
const mongoose = require("mongoose");
// const Listing = require("./models/listing.js"); // accessing listing.js in app.js
const path = require("path"); // requiring path for using ejs pages.
const methodOverride = require("method-override"); // require method override function to use PUT method to update..

const ejsMate = require("ejs-mate");
// const wrapAsync = require("./utils/wrapAsync.js"); // require wrapAsync.js to error handling
const ExpressError = require("./utils/ExpressError.js");

const session = require("express-session");
const MongoStore = require("connect-mongo").default;

const flash = require("connect-flash");

const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// const{ listingSchema, reviewSchema } = require("./schema.js");
// const Review = require("./models/review.js");

const listingRouter = require("./routes/listing.js");
const reviewRouter = require("./routes/review.js");
const userRouter = require("./routes/user.js");

// Creating wanderlust named Database
// const MONGO_URL = "mongodb://127.0.0.1:27017/wanderlust";
const dbUrl = process.env.ATLASDB_URL;

main()
    .then(() => {
        console.log("connected to DB");
    })
    .catch((err) => {
        console.log(err);
    });
 
async function main() {
    await mongoose.connect(dbUrl);
}

// setting index.ejs from views folder
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// use urlencoded for show route
app.use(express.urlencoded({extended: true}));

app.use(express.json()); // this is for express error

app.use(methodOverride("_method")); // use method override function

app.engine('ejs', ejsMate); // using ejs mate package
app.use(express.static(path.join(__dirname, "/public"))); // use to access public folder css file..

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600,
});

store.on("error", () => {
    console.log("ERROR in MONGO SESSION STORE", err);
});

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000,
        maxAge: 7 * 24 * 60 * 60 * 1000,
        httpOnly: true
    }
};

// creating basic API for us
// app.get("/", (req, res) => {
//     res.send("Hi, I am root");
// });



app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(User.authenticate()));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());


app.use((req, res, next) => {
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});


// app.get("/demouser", async (req, res) => {
//     let fakeUser = new User({
//         email: "student@gmail.com",
//         username: "delta-student",
//     });

//     let registeredUser = await User.register(fakeUser, "helloworld");
//     res.send(registeredUser);
// });





//use listing.js
app.use("/listings", listingRouter);

//use review.js
app.use("/listings/:id/reviews", reviewRouter);

app.use("/", userRouter);
/*
// creating new document/route for test listing
app.get("/testListing", async (req, res) => {
    let sampleListing = new Listing({
        title: "My New Villa",
        description: "By the Beach",
        price: 1200,
        location: "Calangute, Goa",
        country: "India",
    });

    await sampleListing.save();
    console.log("sample was saved");
    res.send("successful testing");
});
*/

//handling error if other page is searching by user which is not created..

app.use((req, res, next) => {
    next(new ExpressError(404, "Page Not Found!"));
});

//middleware for asynchronious error handling
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went Wrong!" } = err;
    res.status(statusCode).render("error.ejs", { message });
    // res.status(statusCode).send(message);
});


// starting server at port 8080
app.listen(8080, () => {
    console.log("server is listening to port 8080");
});



// use this command to install ejs-mate: " npm i ejs-mate "