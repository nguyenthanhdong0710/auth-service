import { Router } from "express";
import dbConnect from "../db";
import User from "../models/User";

const router = Router();

router.post("/biometric/verify", async (req, res) => {
  try {
    const { credentialId } = req.body;

    await dbConnect();

    const user = await User.findOne({
      biometrics: { $elemMatch: { credentialID: credentialId } },
    });

    if (!user) {
      throw new Error("User not found");
    }

    user.currentChallenge = "";

    await user.save();

    res.json({ id: user._id, username: user.username });
  } catch (error) {
    console.error(error);
    res.status(404).json({ error: "User not found" });
  }
});

export default router;
