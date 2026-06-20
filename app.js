require("dotenv").config();
const http = require("http");
const { Server } = require("socket.io");
const express = require("express");
const app = express();

const multer = require("multer")

const session = require("express-session");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");

const methodOverride = require("method-override");
app.use(methodOverride("_method"));

const User = require("./models/user");
const authRoutes = require("./routes/authRoutes");

const mongoose = require("mongoose");
const path = require("path");
const ejsMate = require("ejs-mate");

const itemRoutes = require("./routes/itemRoutes");

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, "public/uploads");
    },

    filename: function (req, file, cb) {
        const uniqueName = Date.now() + "-" + file.originalname;
        cb(null, uniqueName);
    }
});

const upload = multer({ storage: storage });

// MongoDB connection
mongoose.connect(process.env.MONGO_URL || "mongodb://127.0.0.1:27017/campusFind")
    .then(() => {
        console.log("MongoDB connected");
    })
    .catch((err) => {
        console.log("MongoDB connection error:", err);
    });

// EJS setup
app.engine("ejs", ejsMate);
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

const sessionOptions = {
    secret: "mysecretcode",
    resave: false,
    saveUninitialized: false
};

app.use(session(sessionOptions));
app.use(flash());

app.use(passport.initialize());
app.use(passport.session());

passport.use(new LocalStrategy(
    {
        usernameField: "email"
    },
    User.authenticate()
));

passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

app.use((req, res, next) => {
    res.locals.currentUser = req.user;
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    next();
});

// Routes


app.use("/", authRoutes);
app.use("/", itemRoutes);

// Server
const server = http.createServer(app);

const io = new Server(server);

app.set("io", io);

io.on("connection", (socket) => {
    console.log("User connected:", socket.id);

    socket.on("joinItemsPage", (pageType) => {
        if (pageType === "lost") {
            socket.join("lostItemsRoom");
        }

        if (pageType === "found") {
            socket.join("foundItemsRoom");
        }
    });

    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

server.listen(3000, () => {
    console.log("Server started on port 3000");
});