import express from "express";
import {
  createTimer,
  editTimers,
  getTimerById,
  getTimers,
} from "../controllers/timer.controller.js";

const router = express.Router();

router.post("/", createTimer);
router.get("/", getTimers);
router.put("/:id", editTimers);
router.get("/:id", getTimerById);

export default router;
