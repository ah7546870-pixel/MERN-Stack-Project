
import express from "express";
import User from "../models/User.js";
import authMiddleware from "../middleware/authMiddleware.js";
import authorizeRoles from "../middleware/roleMiddleware.js";

const router = express.Router();

// USER PROFILE
router.get("/profile", authMiddleware, (req, res) => {
    return res.status(200).json({
        message: "Profile fetched successfully",
        user: req.user
    });
});

// ADMIN ROUTE
router.get("/admin", authMiddleware, authorizeRoles("admin"), (req, res) => {
    return res.status(200).json({
        message: "Welcome, admin",
        user: req.user
    });
});

// MEMBER ROUTE
router.get("/member", authMiddleware, authorizeRoles("member"), (req, res) => {
    return res.status(200).json({
        message: "Welcome, member",
        user: req.user
    });
});

// GET ALL USERS (ADMIN ONLY)
router.get("/", authMiddleware, authorizeRoles("admin"), async (req, res) => {
    try {
        const users = await User.find().select("-password");

        return res.status(200).json({
            message: "Users fetched successfully",
            users: users
        });

    } catch (error) {
        console.error("Error fetching users:", error);

        return res.status(500).json({
            message: "Internal server error"
        });
    }
});

export default router;
