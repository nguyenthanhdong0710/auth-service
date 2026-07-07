import { Router } from "express";
import bcrypt from "bcryptjs";
import dbConnect from "../db";
import User from "../models/User";

const router = Router();

router.post("/verify-password-standalone", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!password) {
      throw new Error("Password required");
    }

    await dbConnect();

    const user = await User.findOne({ username });

    if (!user) {
      throw new Error("User not found");
    }

    const isValidPassword = await bcrypt.compare(password, user.password);

    res.json(isValidPassword);
  } catch (error) {
    console.error("Error verify password:", error);
    res.status(500).json({ error: "Failed to verify password" });
  }
});

export default router;
