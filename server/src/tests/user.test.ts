import App from "../server";
import AuthRoute from "../routes/auth.route";
import UserRoute from "../routes/user.route";
import StoreRoute from "../routes/store.route";
import request from "supertest";
import mongoose from "mongoose";
import { config } from "../utils/config";
import { defaultSignupData, testSessionOptions } from "./setup/test.utils";

const appInstance = new App(
  [new AuthRoute(), new UserRoute(), new StoreRoute()],
  testSessionOptions
);

beforeAll(async () => {
  await mongoose.connect(config.testUri, { dbName: "shibatype-test-user" });
  await mongoose.connection.syncIndexes();
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
}, 30000);

beforeEach(async () => {
  await Promise.all(
    ["users", "tests"].map((name) =>
      mongoose.connection.db.collection(name).deleteMany({})
    )
  );
});

describe("auth", () => {
  it("signs up, keeps the session and never returns the password hash", async () => {
    const agent = request.agent(appInstance.app);

    const signup = await agent.post("/api/auth/signup").send(defaultSignupData);
    expect(signup.statusCode).toBe(201);
    expect(signup.body.displayName).toBe(defaultSignupData.displayName);
    expect(signup.body).not.toHaveProperty("passwordHash");
    expect(signup.headers["set-cookie"][0]).toMatch(/HttpOnly/);

    const me = await agent.get("/api/auth/me");
    expect(me.statusCode).toBe(200);
    expect(me.body.email).toBe(defaultSignupData.email);
    expect(me.body).not.toHaveProperty("passwordHash");
  });

  it("rejects a duplicate email", async () => {
    await request(appInstance.app).post("/api/auth/signup").send(defaultSignupData);
    const again = await request(appInstance.app)
      .post("/api/auth/signup")
      .send({ ...defaultSignupData, email: defaultSignupData.email.toUpperCase() });
    expect(again.statusCode).toBe(409);
  });

  it("rejects a short password", async () => {
    const response = await request(appInstance.app)
      .post("/api/auth/signup")
      .send({ ...defaultSignupData, password: "short" });
    expect(response.statusCode).toBe(400);
  });

  it("logs in with the right password only", async () => {
    await request(appInstance.app).post("/api/auth/signup").send(defaultSignupData);

    const wrong = await request(appInstance.app)
      .post("/api/auth/login")
      .send({ email: defaultSignupData.email, password: "wrong password" });
    expect(wrong.statusCode).toBe(401);

    const agent = request.agent(appInstance.app);
    const right = await agent
      .post("/api/auth/login")
      .send({ email: defaultSignupData.email, password: defaultSignupData.password });
    expect(right.statusCode).toBe(200);
    expect((await agent.get("/api/auth/me")).statusCode).toBe(200);
  });

  it("logs out", async () => {
    const agent = request.agent(appInstance.app);
    await agent.post("/api/auth/signup").send(defaultSignupData);
    expect((await agent.post("/api/auth/logout")).statusCode).toBe(204);
    expect((await agent.get("/api/auth/me")).statusCode).toBe(401);
  });
});

describe("user endpoints", () => {
  it("require a session", async () => {
    const app = request(appInstance.app);
    expect((await app.get("/api/auth/me")).statusCode).toBe(401);
    expect((await app.put("/api/user/me/theme").send({ theme: "dark" })).statusCode).toBe(401);
    expect((await app.post("/api/user/me/themes").send({ theme: "cafe" })).statusCode).toBe(401);
    expect((await app.post("/api/user/me/coins").send({ coinsToAdd: 5 })).statusCode).toBe(401);
  });

  it("charges coins to buy a theme and only allows selecting owned themes", async () => {
    const agent = request.agent(appInstance.app);
    await agent.post("/api/auth/signup").send(defaultSignupData);

    expect((await agent.put("/api/user/me/theme").send({ theme: "cafe" })).statusCode).toBe(400);
    expect((await agent.post("/api/user/me/themes").send({ theme: "cafe" })).statusCode).toBe(409);

    await agent.post("/api/user/me/coins").send({ coinsToAdd: 150 });
    const bought = await agent.post("/api/user/me/themes").send({ theme: "cafe" });
    expect(bought.statusCode).toBe(200);
    expect(bought.body.coins).toBe(50);
    expect(bought.body.themes).toContain("cafe");

    const selected = await agent.put("/api/user/me/theme").send({ theme: "cafe" });
    expect(selected.statusCode).toBe(200);
    expect(selected.body.selectedTheme).toBe("cafe");
  });
});

describe("themes", () => {
  it("lists every theme with all of its colors", async () => {
    const response = await request(appInstance.app).get("/api/store/themes");
    expect(response.statusCode).toBe(200);
    expect(response.body.themes.length).toBeGreaterThan(3);
    for (const theme of response.body.themes) {
      expect(Object.keys(theme).sort()).toEqual(
        [
          "backgroundColor",
          "incorrectChar",
          "name",
          "primaryColor",
          "primaryDark",
          "primaryLight",
          "secondaryColor",
          "textColor",
          "typedChar",
          "untypedChar",
        ]
      );
    }
  });

  it("rejects buying a theme that does not exist", async () => {
    const agent = request.agent(appInstance.app);
    await agent.post("/api/auth/signup").send(defaultSignupData);
    await agent.post("/api/user/me/coins").send({ coinsToAdd: 150 });
    const response = await agent.post("/api/user/me/themes").send({ theme: "not-a-theme" });
    expect(response.statusCode).toBe(400);
  });
});
