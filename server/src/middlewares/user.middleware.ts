import { Request, Response, NextFunction } from "express";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const MIN_PASSWORD_LENGTH = 8;
export const MAX_DISPLAY_NAME_LENGTH = 32;

export const validateSignup = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { email, displayName, password } = req.body ?? {};

  if (typeof email !== "string" || !EMAIL_PATTERN.test(email)) {
    return res.status(400).send({ message: "A valid email is required." });
  }

  if (
    typeof displayName !== "string" ||
    displayName.trim().length === 0 ||
    displayName.trim().length > MAX_DISPLAY_NAME_LENGTH
  ) {
    return res.status(400).send({
      message: `Username must be 1 to ${MAX_DISPLAY_NAME_LENGTH} characters.`,
    });
  }

  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).send({
      message: `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`,
    });
  }

  next();
};

export const validateLogin = (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).send({ message: "Email and password are required." });
  }
  next();
};
