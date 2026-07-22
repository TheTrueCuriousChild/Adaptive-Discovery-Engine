import { Router } from "express";
import { follow, unfollow } from "../controllers/social.controller.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.post("/follow/:userId", requireAuth, follow);
router.delete("/follow/:userId", requireAuth, unfollow);

export default router;
