import express from "express";
import { getActiveTimers, timerImpression } from "../controllers/storefront.controllers.js";


const router = express.Router();

router.get("/", getActiveTimers);
router.post("/impression", timerImpression);

export default router;
