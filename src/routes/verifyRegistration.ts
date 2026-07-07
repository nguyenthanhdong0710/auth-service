import { Router } from "express";
import { verifyRegistrationResponse } from "@simplewebauthn/server";
import dbConnect from "../db";
import User from "../models/User";

const router = Router();

router.post("/biometric/verify-registration", async (req, res) => {
  try {
    const { username, credential, origin } = req.body;

    await dbConnect();

    const user = await User.findOne({ username });

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    const expectedChallenge = user.currentChallenge;

    const url = new URL(origin);

    const verification = await verifyRegistrationResponse({
      response: credential,
      expectedChallenge,
      expectedOrigin: origin,
      expectedRPID: url.hostname,
    });

    let credentialId: string | null = null;

    if (verification.verified) {
      const {
        credential: { id: credentialID, publicKey: credentialPublicKey },
      } = verification.registrationInfo!;

      const counter = verification.registrationInfo!.credential.counter;

      user.biometrics = [
        ...(user.biometrics || []),
        {
          credentialID: credentialID,
          publicKey: credentialPublicKey,
          counter,
        },
      ];

      user.currentChallenge = "";
      await user.save();

      credentialId = credentialID;
    }

    res.json({
      success: verification.verified,
      credentialId,
    });
  } catch (error) {
    console.log("verify-registration error:", error);
    res.status(500).json("Unknown error for verify your identity");
  }
});

export default router;
