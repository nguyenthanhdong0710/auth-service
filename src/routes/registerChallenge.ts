import { Router } from "express";
import { generateRegistrationOptions } from "@simplewebauthn/server";
import base64url from "base64url";
import dbConnect from "../db";
import User from "../models/User";
import { UserBiometric } from "../models/User";

const router = Router();

router.post("/biometric/register-challenge", async (req, res) => {
  try {
    const { username, credentialId, origin } = req.body;

    await dbConnect();

    const user = await User.findOne({ username });

    if (!user) {
      throw new Error("User not found");
    }

    if (
      credentialId &&
      (user.biometrics || []).find(
        (biometric: UserBiometric) => biometric.credentialID === credentialId
      )
    ) {
      res.json(null);
      return;
    }

    const url = new URL(origin);

    const options = await generateRegistrationOptions({
      rpName: "Personal Investment Report",
      rpID: url.hostname,
      userID: Uint8Array.from(
        Array.from({ length: 10 }).map((_, index) => index)
      ),
      userName: user.username,
      authenticatorSelection: {
        residentKey: "required",
        userVerification: "required",
        authenticatorAttachment: "platform",
      },
      timeout: 60000,
    });

    user.currentChallenge = base64url.encode(Buffer.from(options.challenge));

    await user.save();

    res.json({
      ...options,
      user: {
        ...options.user,
        id: base64url.encode(Buffer.from(options.user.id)),
      },
      challenge: user.currentChallenge,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Unknown error" });
  }
});

export default router;
