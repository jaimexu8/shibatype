import { Router, Request } from "express";
import { Routes } from "../interfaces/app.interface";
import UserModel, { toPublicUser } from "../models/User";
import { requireAuth } from "../middlewares/auth.middleware";
import {
  validateLogin,
  validateSignup,
} from "../middlewares/user.middleware";
import { hashPassword, verifyPassword } from "../utils/password";
import { SignupData } from "../interfaces/user.interface";
import { SESSION_COOKIE_NAME } from "../utils/config";

const DUPLICATE_KEY_ERROR = 11000;

function startSession(req: Request, userId: string): Promise<void> {
  return new Promise((resolve, reject) => {
    req.session.regenerate((regenerateError) => {
      if (regenerateError) return reject(regenerateError);
      req.session.userId = userId;
      req.session.save((saveError) =>
        saveError ? reject(saveError) : resolve()
      );
    });
  });
}

export default class AuthRoute implements Routes {
  public router = Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.post("/api/auth/signup", validateSignup, async (req, res) => {
      const { email, displayName, password } = req.body as SignupData;
      try {
        const user = await UserModel.create({
          email,
          displayName,
          passwordHash: await hashPassword(password),
        });
        await startSession(req, user._id.toString());
        res.status(201).send(toPublicUser(user));
      } catch (error) {
        if (
          error instanceof Error &&
          "code" in error &&
          error.code === DUPLICATE_KEY_ERROR
        ) {
          return res
            .status(409)
            .send({ message: "An account with that email already exists." });
        }
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    this.router.post("/api/auth/login", validateLogin, async (req, res) => {
      const { email, password } = req.body as { email: string; password: string };
      try {
        const user = await UserModel.findOne({
          email: email.trim().toLowerCase(),
        }).select("+passwordHash");
        if (!user || !(await verifyPassword(password, user.passwordHash))) {
          return res.status(401).send({ message: "Invalid email or password." });
        }
        await startSession(req, user._id.toString());
        res.status(200).send(toPublicUser(user));
      } catch {
        res.status(500).send({ message: "Internal Server Error" });
      }
    });

    this.router.post("/api/auth/logout", (req, res) => {
      req.session.destroy((error) => {
        if (error) {
          return res.status(500).send({ message: "Internal Server Error" });
        }
        res.clearCookie(SESSION_COOKIE_NAME);
        res.status(204).end();
      });
    });

    this.router.get("/api/auth/me", requireAuth, async (req, res) => {
      try {
        const user = await UserModel.findById(req.session.userId);
        if (!user) {
          return res.status(401).send({ message: "Not signed in." });
        }
        res.status(200).send(toPublicUser(user));
      } catch {
        res.status(500).send({ message: "Internal Server Error" });
      }
    });
  }
}
