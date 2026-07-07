import { model, models, Schema } from "mongoose";

export type UserBiometric = {
  credentialID: string; // base64
  publicKey: string;
  counter: number;
};

export type User = {
  username: string;
  password: string;
  biometrics: UserBiometric[];
  currentChallenge: string;
};

const CredentialSchema = new Schema<UserBiometric>(
  {
    credentialID: String, // base64
    publicKey: String,
    counter: Number,
  },
  { _id: false }
);

const UserSchema = new Schema<User>({
  username: { type: String, required: true, unique: true },
  password: { type: String }, // optional fallback password
  biometrics: [CredentialSchema],
  currentChallenge: String, // store for verify step
});

export default models.User || model<User>("User", UserSchema);
