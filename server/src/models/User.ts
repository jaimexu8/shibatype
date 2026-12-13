import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    displayName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    tests: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "Test" }],
      default: [],
      required: true,
    },
    coins: {
      type: Number,
      default: 0,
      required: true,
    },
    themes: {
      type: [String],
      default: ["dark"],
      required: true,
    },
    selectedTheme: {
      type: String,
      default: "dark",
      required: true,
    },
  },
  { timestamps: true }
);

const UserModel = mongoose.model("users", UserSchema);

type UserDocument = InstanceType<typeof UserModel>;

export function toPublicUser(user: UserDocument) {
  return {
    id: user._id.toString(),
    displayName: user.displayName,
    email: user.email,
    coins: user.coins,
    themes: user.themes,
    selectedTheme: user.selectedTheme,
  };
}

export default UserModel;
