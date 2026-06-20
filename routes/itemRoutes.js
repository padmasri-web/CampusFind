const express = require("express");
const mongoose = require('mongoose')
const multer = require("multer");
const router = express.Router();
const Claim = require("../models/claim");


const { storage, cloudinary } = require("../cloudConfig");

const Item = require("../models/item");

const isLoggedIn = require("../middlewares/isLoggedIn");

const isOwner = require("../middlewares/isOwner");

const fileFilter = function (req, file, cb) {
    if (file.mimetype.startsWith("image/")) {
        cb(null, true);
    } else {
        cb(new Error("Only image files are allowed!"), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

// Home page
router.get("/home", async (req, res) => {
    const totalLost = await Item.countDocuments({ type: "lost" });
    const totalFound = await Item.countDocuments({ type: "found" });
    const openItems = await Item.countDocuments({ status: "open" });
    const returnedItems = await Item.countDocuments({ status: "returned" });

    res.render("items/home", {
        totalLost,
        totalFound,
        openItems,
        returnedItems
    });
});

router.get("/", (req, res) => {
    // res.render("items/home");
    res.redirect('/home')
});

// Lost item form
router.get("/items/lost/new", isLoggedIn, (req, res) => {
    res.render("items/lostNew");
});

// Found item form
router.get("/items/found/new", isLoggedIn, (req, res) => {
    res.render("items/foundNew");
});

router.get("/profile", isLoggedIn, async (req, res) => {
    res.render("auth/profile");
});

// Save lost item
router.post("/items/lost", isLoggedIn, upload.single("image"), async (req, res) => {
    const {
        title,
        category,
        description,
        location,
        itemDate,
        contactName,
        contactPhone,
        contactEmail
    } = req.body;

    const newItem = new Item({
        title,
        type: "lost",
        category,
        description,
        location,
        itemDate,
        contactName,
        contactPhone,
        contactEmail,
        postedBy: req.user._id,
        imageUrl: req.file ? req.file.path : "",
        imageFilename: req.file ? req.file.filename : "",
        status: "open"
    });

    await newItem.save();

    const io = req.app.get("io");
    io.to("lostItemsRoom").emit("itemsUpdated");

    res.redirect("/items/lost");
});

// Save found item
router.post("/items/found", isLoggedIn, upload.single("image"), async (req, res) => {
    const {
        title,
        category,
        description,
        location,
        itemDate,
        contactName,
        contactPhone,
        contactEmail
    } = req.body;

    const newItem = new Item({
        title,
        type: "found",
        category,
        description,
        location,
        itemDate,
        contactName,
        contactPhone,
        contactEmail,
        postedBy: req.user._id,
        imageUrl: req.file ? req.file.path : "",
        imageFilename: req.file ? req.file.filename : "",
        status: "open"
    });

    await newItem.save();

    const io = req.app.get("io");
    io.to("foundItemsRoom").emit("itemsUpdated");

    res.redirect("/items/found");
});

// Show only lost items
router.get("/items/lost", isLoggedIn, async (req, res) => {
    const { search, category, status, location } = req.query;

    let filter = {
        type: "lost"
    };

    if (search && search.trim() !== "") {
        filter.$or = [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ];
    }

    if (category && category !== "") {
        filter.category = category;
    }

    if (status && status !== "") {
        filter.status = status;
    }

    if (location && location.trim() !== "") {
        filter.location = { $regex: location, $options: "i" };
    }

    const lostItems = await Item.find(filter).sort({ createdAt: -1 });

    res.render("items/lostIndex", {
        lostItems,
        search,
        category,
        status,
        location
    });
});

// Show only found items
router.get("/items/found", isLoggedIn, async (req, res) => {
    const { search, category, status, location } = req.query;

    let filter = {
        type: "found"
    };

    if (search && search.trim() !== "") {
        filter.$or = [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ];
    }

    if (category && category !== "") {
        filter.category = category;
    }

    if (status && status !== "") {
        filter.status = status;
    }

    if (location && location.trim() !== "") {
        filter.location = { $regex: location, $options: "i" };
    }

    const foundItems = await Item.find(filter).sort({ createdAt: -1 });

    res.render("items/foundIndex", {
        foundItems,
        search,
        category,
        status,
        location
    });
});

// router.get("/items/:id", isLoggedIn, async (req, res) => {
//     const { id } = req.params;

//     const item = await Item.findById(id);

//     res.render("items/show", { item });
// });




router.get("/items/:id/edit", isLoggedIn, isOwner, async (req, res) => {
    const { id } = req.params;

    const item = await Item.findById(id);

    res.render("items/edit", { item });
});

router.put("/items/:id", isLoggedIn, isOwner, upload.single("image"), async (req, res) => {
    const { id } = req.params;

    const item = await Item.findById(id);

    if (!item) {
        req.flash("error", "Item not found!");
        return res.redirect("/home");
    }

    const {
        title,
        category,
        description,
        location,
        itemDate,
        contactName,
        contactPhone,
        contactEmail
    } = req.body;

    const updatedData = {
        title,
        category,
        description,
        location,
        itemDate,
        contactName,
        contactPhone,
        contactEmail
    };

    if (req.file) {
        if (item.imageFilename) {
            await cloudinary.uploader.destroy(item.imageFilename);
        }

        updatedData.imageUrl = req.file.path;
        updatedData.imageFilename = req.file.filename;
    }

    await Item.findByIdAndUpdate(id, updatedData);

    const io = req.app.get("io");

    if (item.type === "lost") {
        io.to("lostItemsRoom").emit("itemsUpdated");
    } else {
        io.to("foundItemsRoom").emit("itemsUpdated");
    }

    req.flash("success", "Item updated successfully!");
    res.redirect(`/items/${id}`);
});

router.delete("/items/:id", isLoggedIn, isOwner, async (req, res) => {
    const { id } = req.params;

    const item = await Item.findById(id);

    if (!item) {
        req.flash("error", "Item not found!");
        return res.redirect("/home");
    }

    const redirectPath = item.type === "lost" ? "/items/lost" : "/items/found";

    if (item.imageFilename) {
        await cloudinary.uploader.destroy(item.imageFilename);
    }

    await Item.findByIdAndDelete(id);

    const io = req.app.get("io");

    if (item.type === "lost") {
        io.to("lostItemsRoom").emit("itemsUpdated");
    } else {
        io.to("foundItemsRoom").emit("itemsUpdated");
    }

    req.flash("success", "Item deleted successfully!");
    res.redirect(redirectPath);
});

router.get("/items/:id/claim", isLoggedIn, async (req, res) => {
    const { id } = req.params;

    const item = await Item.findById(id);

    if (!item) {
        req.flash("error", "Item not found!");
        return res.redirect("/home");
    }

    if (item.postedBy.equals(req.user._id)) {
        req.flash("error", "You cannot claim your own item!");
        return res.redirect(`/items/${id}`);
    }

    if ((item.status || "open") !== "open") {
        req.flash("error", "This item already has an accepted claim!");
        return res.redirect(`/items/${id}`);
    }

    res.render("items/claim", { item });
});

router.post("/items/:id/claim", isLoggedIn, async (req, res) => {
    const { id } = req.params;
    const { proofMessage } = req.body;

    const item = await Item.findById(id);

    if (!item) {
        req.flash("error", "Item not found!");
        return res.redirect("/home");
    }

    if (item.postedBy.equals(req.user._id)) {
        req.flash("error", "You cannot claim your own item!");
        return res.redirect(`/items/${id}`);
    }

    if ((item.status || "open") !== "open") {
        req.flash("error", "This item already has an accepted claim!");
        return res.redirect(`/items/${id}`);
    }

    const existingClaim = await Claim.findOne({
        item: id,
        claimedBy: req.user._id
    });

    if (existingClaim) {
        req.flash("error", "You have already claimed this item!");
        return res.redirect(`/items/${id}`);
    }

    const claim = new Claim({
        item: id,
        claimedBy: req.user._id,
        proofMessage
    });

    await claim.save();

    req.flash("success", "Claim request submitted!");
    res.redirect(`/items/${id}`);
});

router.post("/claims/:claimId/accept", isLoggedIn, async (req, res) => {
    const { claimId } = req.params;

    const claim = await Claim.findById(claimId).populate("item");

    if (!claim) {
        req.flash("error", "Claim not found!");
        return res.redirect("/home");
    }

    if (!claim.item.postedBy.equals(req.user._id)) {
        req.flash("error", "You are not allowed to do that!");
        return res.redirect(`/items/${claim.item._id}`);
    }

    if ((claim.item.status || "open") !== "open") {
        req.flash("error", "A claim has already been accepted for this item!");
        return res.redirect(`/items/${claim.item._id}`);
    }

    claim.status = "accepted";
    await claim.save();

    claim.item.status = "accepted";
    await claim.item.save();

    await Claim.updateMany(
        {
            item: claim.item._id,
            _id: { $ne: claim._id }
        },
        {
            status: "rejected"
        }
    );

    const io = req.app.get("io");

    if (claim.item.type === "lost") {
        io.to("lostItemsRoom").emit("itemsUpdated");
    } else {
        io.to("foundItemsRoom").emit("itemsUpdated");
    }

    req.flash("success", "Claim accepted!");
    res.redirect(`/items/${claim.item._id}`);
});


router.post("/claims/:claimId/reject", isLoggedIn, async (req, res) => {
    const { claimId } = req.params;

    const claim = await Claim.findById(claimId).populate("item");

    if (!claim) {
        req.flash("error", "Claim not found!");
        return res.redirect("/home");
    }

    if (!claim.item.postedBy.equals(req.user._id)) {
        req.flash("error", "You are not allowed to do that!");
        return res.redirect(`/items/${claim.item._id}`);
    }

    if (claim.status !== "pending") {
        req.flash("error", "This claim is already processed!");
        return res.redirect(`/items/${claim.item._id}`);
    }

    claim.status = "rejected";
    await claim.save();

    req.flash("success", "Claim rejected!");
    res.redirect(`/items/${claim.item._id}`);
});

router.post("/items/:id/returned", isLoggedIn, isOwner, async (req, res) => {
    const { id } = req.params;

    const item = await Item.findById(id);

    if (!item) {
        req.flash("error", "Item not found!");
        return res.redirect("/home");
    }

    if (item.status !== "accepted") {
        req.flash("error", "Only accepted items can be marked as returned!");
        return res.redirect(`/items/${id}`);
    }

    item.status = "returned";
    await item.save();

    const io = req.app.get("io");

    if (item.type === "lost") {
        io.to("lostItemsRoom").emit("itemsUpdated");
    } else {
        io.to("foundItemsRoom").emit("itemsUpdated");
    }

    req.flash("success", "Item marked as returned!");
    res.redirect(`/items/${id}`);
});

router.get("/my-posts", isLoggedIn, async (req, res) => {
    const myItems = await Item.find({
        postedBy: req.user._id
    }).sort({ createdAt: -1 });

    res.render("items/myPosts", { myItems });
});

router.get("/my-claims", isLoggedIn, async (req, res) => {
    const myClaims = await Claim.find({
        claimedBy: req.user._id
    })
        .populate("item")
        .sort({ createdAt: -1 });

    res.render("items/myClaims", { myClaims });
});

router.get("/api/items/lost", isLoggedIn, async (req, res) => {
    const { search, category, status, location } = req.query;

    let filter = {
        type: "lost"
    };

    if (search && search.trim() !== "") {
        filter.$or = [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ];
    }

    if (category && category !== "") {
        filter.category = category;
    }

    if (status && status !== "") {
        filter.status = status;
    }

    if (location && location.trim() !== "") {
        filter.location = { $regex: location, $options: "i" };
    }

    const lostItems = await Item.find(filter).sort({ createdAt: -1 });

    res.json(lostItems);
});

router.get("/api/items/found", isLoggedIn, async (req, res) => {
    const { search, category, status, location } = req.query;

    let filter = {
        type: "found"
    };

    if (search && search.trim() !== "") {
        filter.$or = [
            { title: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } }
        ];
    }

    if (category && category !== "") {
        filter.category = category;
    }

    if (status && status !== "") {
        filter.status = status;
    }

    if (location && location.trim() !== "") {
        filter.location = { $regex: location, $options: "i" };
    }

    const foundItems = await Item.find(filter).sort({ createdAt: -1 });

    res.json(foundItems);
});


router.get("/items/:id", isLoggedIn, async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        req.flash("error", "Invalid item URL!");
        return res.redirect("/home");
    }

    const item = await Item.findById(id);

    if (!item) {
        req.flash("error", "Item not found!");
        return res.redirect("/home");
    }

    const claims = await Claim.find({ item: id })
        .populate("claimedBy")
        .sort({ createdAt: -1 });

    res.render("items/show", { item, claims });
});


module.exports = router;