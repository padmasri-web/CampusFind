const express = require("express");
const router = express.Router();

const passport = require("passport");
const User = require("../models/user");

// Signup form
router.get("/signup", (req, res) => {
    res.render("auth/signup");
});

// Login form
router.get("/login", (req, res) => {
    res.render("auth/login");
});


// Signup logic
router.post("/signup", async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        const newUser = new User({
            name,
            email
        });

        const registeredUser = await User.register(newUser, password);

        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }

            req.flash("success", "Welcome to CampusFind!");
            res.redirect("/login");
        });

    } catch (err) {
        req.flash("error", err.message);
        res.redirect("/signup");
    }
});


// Login logic
router.post(
    "/login",
    passport.authenticate("local", {
        failureRedirect: "/login",
        failureFlash: "Invalid email or password"
    }),
    (req, res) => {
        req.flash("success", "Logged in successfully!");
        res.redirect("/home");
    }
);
// Logout
router.get("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) {
            return next(err);
        }

        req.flash("success", "Logged out successfully!");
        res.redirect("/");
    });
});

module.exports = router;