import { randomBytes } from "crypto";
import { MongoStore } from "connect-mongo";
import UserRoute from "./routes/user.route";
import TestRoute from "./routes/test.route";
import StoreRoute from "./routes/store.route";
import AuthRoute from "./routes/auth.route";
import App from "./server";
import { isStitchPreview } from "./data/stitch-preview";
import { config } from "./utils/config";

const routes = [new AuthRoute(), new UserRoute(), new TestRoute(), new StoreRoute()];

if (isStitchPreview()) {
  console.log(
    "Stitch preview mode: serving fixture API data without MongoDB"
  );
  const app = new App(routes, { secret: randomBytes(32).toString("hex") });
  app.listen();
} else {
  if (!config.uri || !config.sessionSecret) {
    console.error("URI and SESSION_SECRET must be set.");
    process.exit(1);
  }
  const app = new App(routes, {
    secret: config.sessionSecret,
    store: MongoStore.create({ mongoUrl: config.uri }),
    secureCookies: config.secureCookies,
  });
  app.connectToDatabase().then(() => {
    app.listen();
  });
}
