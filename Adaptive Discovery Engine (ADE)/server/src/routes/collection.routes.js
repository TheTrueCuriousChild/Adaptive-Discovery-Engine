import { Router } from "express";
import { addToCollection, createCollection, listCollections } from "../controllers/collection.controller.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", optionalAuth, listCollections);
router.post("/", requireAuth, createCollection);
router.post("/:id/items", requireAuth, addToCollection);

export default router;
