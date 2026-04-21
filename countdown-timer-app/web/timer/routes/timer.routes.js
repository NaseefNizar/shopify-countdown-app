import express from "express";
import { createTimer, getTimers } from "../controllers/timer.controller.js";

const router = express.Router();

router.post("/", createTimer);
router.get("/", getTimers);

export default router;
