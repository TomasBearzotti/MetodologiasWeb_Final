import { Router } from "express";
import {
  uploadImage,
  uploadImageByUrl,
  uploadSingleImageMiddleware,
} from "../controllers/uploads.controller.js";
import { authMiddleware, requireRole } from "../middlewares/auth.middleware.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  requireRole("admin"),
  uploadSingleImageMiddleware,
  uploadImage,
);

router.post("/from-url", authMiddleware, requireRole("admin"), uploadImageByUrl);

export default router;
