const User = require("../models/authController");

const signup = async (req, res) => {
    try {
        const { name, email, mobile, password } = req.body;
        console.log(req.body);
        if (!name, !email, !mobile, !password) {
            return res.send("All field are required");
        }
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(409).json({ message: "Email is already registered" });
        }

        const user = await User({ name, email, mobile, password });
        await user.save();
        res.status(201).json({ message: "User created successfully!" });
    }
    catch (err) {
        console.log(err.message);
        res.status(500).json({ message: err.message });
    }
}

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        console.log(req.body);
        const userExists = await User.findOne({ email });
        if (!userExists) {
            return res.status(404).json({ message: "Email not found"});
        }
        if (password == userExists.password) {
            return res.status(200).json({ message : "Login successfully!" });
        }
        res.json({ message: "Invalid credentials!"});
    }
    catch (err) {
        console.log(err);
        res.status(500).json({ message: err.message });
    }
}

module.exports = { signup, login };