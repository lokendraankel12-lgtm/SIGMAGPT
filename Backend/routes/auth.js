import express from "express";
import passport from "passport";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { isAuthenticated } from "../middleware/auth.js";

const router = express.Router();

const createToken = (user) =>
    jwt.sign({ id: user._id }, process.env.SESSION_SECRET, { expiresIn: "7d" });

router.post("/signup", async (req, res, next) => {
    try {
        const { name, email, password } = req.body;
        if (!name || !email || !password) {
            return res.status(400).json({ message: "Name, email, and password are required" });
        }

        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ message: "Email already registered" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await User.create({ name, email, password: hashedPassword });
        const token = createToken(user);

        req.login(user, (err) => {
            if (err) return next(err);
            return res.status(201).json({
                message: "Signup successful",
                token,
                user: { id: user._id, name: user.name, email: user.email }
            });
        });
    } catch (err) {
        next(err);
    }
});

router.post("/login", (req, res, next) => {
    passport.authenticate("local", (err, user, info) => {
        if (err) return next(err);
        if (!user) {
            return res.status(401).json({ message: info?.message || "Invalid credentials" });
        }
        const token = createToken(user);
        req.login(user, (loginErr) => {
            if (loginErr) return next(loginErr);
            return res.json({
                message: "Login successful",
                token,
                user: { id: user._id, name: user.name, email: user.email }
            });
        });
    })(req, res, next);
});

router.post("/logout", (req, res, next) => {
    req.logout((err) => {
        if (err) return next(err);
        req.session.destroy(() => {
            res.clearCookie("connect.sid");
            return res.json({ message: "Logged out successfully" });
        });
    });
});

router.get("/me", isAuthenticated, (req, res) => {
    return res.json({
        user: {
            id: req.user._id,
            name: req.user.name,
            email: req.user.email
        }
    });
});

export default router;