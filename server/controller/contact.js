const Contact = require('../models/contactSchema');

const addContact = async (req, res) => {
    try {
        const {
            id,
            firstName,
            lastName,
            name,
            phoneNumbers,
            emails,
            contactType,
            imageAvailable,
            image,
            lookupKey,
            isFavorite
        } = req.body;

        console.log("Request body:", req.body);

        // Optional: Prevent duplicate contacts by lookupKey
        const exists = await Contact.findOne({ lookupKey });

        if (exists) {
            return res.status(409).json({
                message: "Contact already exists!",
                contact: exists
            });
        }

        const newContact = new Contact({
            id,
            firstName,
            lastName,
            name,
            phoneNumbers: phoneNumbers || [],
            emails: emails || [],
            contactType,
            imageAvailable,
            image,
            lookupKey,
            isFavorite
        });

        await newContact.save();

        res.status(201).json({ message: "Contact saved successfully!" });

    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({
            message: "Something went wrong!",
            error: err.message
        });
    }
};

const getContacts = async (req, res) => {
    try {
        const contacts = (await Contact.find().sort({ name: 1 }));
        res.status(200).json(contacts);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
}

module.exports = { addContact, getContacts };
