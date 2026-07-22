import { Router } from "express";
import { getContent, interact, listContent } from "../controllers/content.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", listContent);
router.get("/:id", getContent);
router.post("/:id/interactions", requireAuth, interact);

export default router;
