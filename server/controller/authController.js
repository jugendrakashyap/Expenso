const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const nodemailer = require("nodemailer");
require("dotenv").config();
const SECRET_KEY = process.env.SECRET_KEY;
const User = require("../models/authController");

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
});

const signup = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;
        if (!name || !email || !phone || !password)
            return res.status(400).json({ message: "All fields are required" });

        const userExists = await User.findOne({ email });
        if (userExists)
            return res.status(409).json({ message: "Email is already registered" });

        const hashed = await bcrypt.hash(password, 10);
        await User.create({ name, email, phone, password: hashed });
        res.status(201).json({ message: "Account created successfully!" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        if (!email || !password)
            return res.status(400).json({ message: "Email and password are required" });

        const user = await User.findOne({ email });
        if (!user)
            return res.status(404).json({ message: "No account found with this email" });

        if (!user.password)
            return res.status(401).json({ message: "This account uses Google Sign-In. Please login with Google." });

        const valid = await bcrypt.compare(password, user.password);
        if (!valid)
            return res.status(401).json({ message: "Invalid password" });

        const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, SECRET_KEY, { expiresIn: "7d" });
        res.status(200).json({ message: "Login successful!", token, user: { name: user.name, email: user.email, avatar: user.avatar } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Called by NextAuth after Google sign-in to upsert user and return a JWT
const googleAuth = async (req, res) => {
    try {
        const { name, email, googleId, avatar } = req.body;
        if (!email || !googleId)
            return res.status(400).json({ message: "Invalid Google credentials" });

        let user = await User.findOneAndUpdate(
            { email },
            { $setOnInsert: { name, email }, $set: { googleId, avatar } },
            { upsert: true, new: true, runValidators: false }
        );

        const token = jwt.sign({ id: user._id, email: user.email, name: user.name }, SECRET_KEY, { expiresIn: "7d" });
        res.status(200).json({ token, user: { name: user.name, email: user.email, avatar: user.avatar } });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) return res.status(400).json({ message: 'Email is required' });

        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ message: 'No account found with this email' });
        if (!user.password) return res.status(400).json({ message: 'This account uses Google Sign-In. No password to reset.' });

        const token = crypto.randomBytes(32).toString('hex');
        user.resetToken = token;
        user.resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
        await user.save();

        const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${token}`;
        await transporter.sendMail({
            from: `"Expenso" <${process.env.EMAIL_USER}>`,
            to: email,
            subject: 'Reset your Expenso password',
            html: `
                <div style="font-family:sans-serif;max-width:480px;margin:auto;padding:32px;border:1px solid #e5e7eb;border-radius:16px">
                    <h2 style="color:#00B359">Expenso</h2>
                    <p>Hi ${user.name},</p>
                    <p>Click the button below to reset your password. This link expires in <strong>1 hour</strong>.</p>
                    <a href="${resetUrl}" style="display:inline-block;margin:20px 0;padding:12px 28px;background:#00B359;color:#fff;border-radius:8px;text-decoration:none;font-weight:600">Reset Password</a>
                    <p style="color:#6b7280;font-size:13px">If you didn't request this, you can safely ignore this email.</p>
                </div>
            `,
        });

        res.status(200).json({ message: 'Password reset link sent to your email' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token, password } = req.body;
        if (!token || !password) return res.status(400).json({ message: 'Token and password are required' });
        if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });

        const user = await User.findOne({ resetToken: token, resetTokenExpiry: { $gt: new Date() } });
        if (!user) return res.status(400).json({ message: 'Reset link is invalid or has expired' });

        user.password = await bcrypt.hash(password, 10);
        user.resetToken = undefined;
        user.resetTokenExpiry = undefined;
        await user.save();

        res.status(200).json({ message: 'Password reset successfully! You can now login.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteAccount = async (req, res) => {
    try {
        const userId = req.user?.id || req.body?.userId;
        const email = req.user?.email || req.body?.email;

        if (!userId && !email) {
            return res.status(400).json({ message: "User identification required" });
        }

        const query = userId ? { _id: userId } : { email };
        await User.findOneAndDelete(query);

        res.status(200).json({ message: "Account and associated data deleted successfully" });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { signup, login, googleAuth, forgotPassword, resetPassword, deleteAccount };

