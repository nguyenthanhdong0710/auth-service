import { Router } from "express";
import bcrypt from "bcryptjs";
import dbConnect from "../db";
import User from "../models/User";

const router = Router();

router.post("/verify-password", async (req, res) => {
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

    if (!isValidPassword) {
      throw new Error("Invalid password");
    }

    res.json({ id: user._id, username: user.username });
  } catch (error) {
    console.error(error);
    res.status(401).json({ error: "Login process failed" });
  }
});

export default router;
