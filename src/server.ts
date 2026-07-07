import express from "express";
import { config } from "./config";
import { apiKeyAuth } from "./middleware/apiKeyAuth";
import verifyPassword from "./routes/verifyPassword";
import verifyCredential from "./routes/verifyCredential";
import registerChallenge from "./routes/registerChallenge";
import verifyRegistration from "./routes/verifyRegistration";
import authChallenge from "./routes/authChallenge";
import verifyPasswordStandalone from "./routes/verifyPasswordStandalone";

const app = express();

app.use(express.json());
app.use(apiKeyAuth);

app.use(verifyPassword);
app.use(verifyCredential);
app.use(registerChallenge);
app.use(verifyRegistration);
app.use(authChallenge);
app.use(verifyPasswordStandalone);

app.listen(config.port, () => {
  console.log(`auth-service listening on port ${config.port}`);
});
