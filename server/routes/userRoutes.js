// for creating routes and api end points

import express from "express";
import { signup, login, checkAuth, updateProfile } from "../Controllers/userControllers.js";
import { authMiddleware } from "../middlewares/authMiddleware.js";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.get("/check", authMiddleware, checkAuth);
router.put("/update-profile", authMiddleware, updateProfile);

export default router;

//
