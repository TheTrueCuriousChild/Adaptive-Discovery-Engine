import { Router } from "express";
import { home, recommendations } from "../controllers/discovery.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/home", optionalAuth, home);
router.get("/recommendations", requireAuth, recommendations);

export default router;
