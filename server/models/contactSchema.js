const mongoose = require("mongoose");

const phoneNumbersSchema = new mongoose.Schema({
    id: Number,
    number: String,
    isPrimary: Boolean,
    label: String,
    type: String,
}, { _id: false });

const emailsSchema = new mongoose.Schema({
    id: Number,
    email: String,
    isPrimary: Boolean,
    label: String,
}, { _id: false });

const contactSchema = new mongoose.Schema({
    id: Number,
    firstName: String,
    lastName: String,
    name: String,
    phoneNumbers: {
        type: [phoneNumbersSchema],
        default: []
    },
    emails: {
        type: [emailsSchema],
        default: []
    },
    contactType: {
        type: String,
        default: "personal"
    },
    imageAvailable: Boolean,
    image: {
        type: mongoose.Schema.Types.Mixed,
        default: null
    },
    lookupKey: String,
    isFavorite: {
        type: Boolean,
        default: false
    }

}, { timestamps: true });

const Contact = mongoose.model("Contact", contactSchema);

module.exports = Contact;
