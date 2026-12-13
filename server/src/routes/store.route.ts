import { Router } from "express";
import { Routes } from "../interfaces/app.interface";
import { THEMES } from "../data/themes";

export default class StoreRoute implements Routes {
  public router = Router();

  constructor() {
    this.initializeRoutes();
  }

  private initializeRoutes() {
    this.router.get("/api/store/themes", (_req, res) => {
      res.status(200).json({ themes: THEMES });
    });
  }
}
