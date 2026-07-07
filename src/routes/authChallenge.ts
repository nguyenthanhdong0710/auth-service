import { Router } from "express";
import { generateAuthenticationOptions } from "@simplewebauthn/server";
import base64url from "base64url";
import dbConnect from "../db";
import User from "../models/User";
import { UserBiometric } from "../models/User";

const router = Router();

router.post("/biometric/auth-challenge", async (req, res) => {
  try {
    const { credentialId, origin } = req.body;

    await dbConnect();

    const user = await User.findOne({
      biometrics: { $elemMatch: { credentialID: credentialId } },
    });

    if (!user) {
      res.status(400).json({ error: "No biometric credentials" });
      return;
    }

    const url = new URL(origin);

    const options = await generateAuthenticationOptions({
      allowCredentials: user.biometrics.map((cred: UserBiometric) => ({
        id: cred.credentialID,
        type: "public-key",
      })),
      userVerification: "preferred",
      timeout: 60000,
      rpID: url.hostname,
    });

    user.currentChallenge = base64url.encode(Buffer.from(options.challenge));

    await user.save();

    res.json({
      ...options,
      challenge: user.currentChallenge,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unknown error" });
  }
});

export default router;
