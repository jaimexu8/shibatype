import dotenv from "dotenv";
import path from "path";

const rootEnvPath = path.resolve(__dirname, "../../../.env");

dotenv.config({ path: rootEnvPath });

export const SESSION_COOKIE_NAME = "shibatype.sid";

export const config = {
  uri: process.env.URI,
  testUri: process.env.TEST_URI,
  sessionSecret: process.env.SESSION_SECRET,
  secureCookies: process.env.COOKIE_SECURE === "true",
};
