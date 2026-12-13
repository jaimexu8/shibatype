import App from "../server";
import AuthRoute from "../routes/auth.route";
import TestRoute from "../routes/test.route";
import request from "supertest";
import mongoose from "mongoose";
import { config } from "../utils/config";
import {
  defaultCreateTestData,
  defaultSignupData,
  testSessionOptions,
} from "./setup/test.utils";

const appInstance = new App(
  [new AuthRoute(), new TestRoute()],
  testSessionOptions
);

beforeAll(async () => {
  await mongoose.connect(config.testUri, { dbName: "shibatype-test-test" });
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

describe("POST /api/test/", () => {
  it("requires a session", async () => {
    const response = await request(appInstance.app)
      .post("/api/test/")
      .send(defaultCreateTestData());
    expect(response.statusCode).toBe(401);
  });

  it("saves results under the signed-in user", async () => {
    const agent = request.agent(appInstance.app);
    await agent.post("/api/auth/signup").send(defaultSignupData);

    const response = await agent
      .post("/api/test/")
      .send({ ...defaultCreateTestData(), displayName: "someone else" });
    expect(response.statusCode).toBe(201);
    expect(response.body.displayName).toBe(defaultSignupData.displayName);

    const mine = await agent.get("/api/test/me");
    expect(mine.statusCode).toBe(200);
    expect(mine.body).toHaveLength(1);
  });
});

describe("GET /api/test/leaderboard/", () => {
  it("lists saved results", async () => {
    const agent = request.agent(appInstance.app);
    await agent.post("/api/auth/signup").send(defaultSignupData);
    await agent.post("/api/test/").send(defaultCreateTestData());

    const data = await request(appInstance.app)
      .get("/api/test/leaderboard/")
      .query({ sortOrder: -1, count: 100 });

    expect(data.statusCode).toBe(201);
    expect(data.body[0].displayName).toBe(defaultSignupData.displayName);
  });
});
