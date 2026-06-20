const Item = require("../models/item");

module.exports = async (req, res, next) => {
    const { id } = req.params;

    const item = await Item.findById(id);

    if (!item) {
        req.flash("error", "Item not found!");
        return res.redirect("/");
    }

    if (!item.postedBy.equals(req.user._id)) {
        req.flash("error", "You are not allowed to do that!");
        return res.redirect(`/items/${id}`);
    }

    next();
};