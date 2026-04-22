import express from "express";
import { createTimer, getTimers } from "../controllers/timer.controller.js";

const router = express.Router();

router.post("/", createTimer);
router.get("/", getTimers);

const combineDateTime = (date, time) => {
    const [hours, minutes] = time.split(":");
    const d = new Date(date);
    d.setHours(parseInt(hours), parseInt(minutes), 0, 0);
    return d;
  };
  
  router.get("/timer", async (req, res) => {
    try {
      const { productId, collectionIds = "", shop } = req.query;
  
      if (!productId || !shop) {
        return res.json(null);
      }
  
      // Convert query collections → array
      const collectionGids = collectionIds
        ? collectionIds.split(",")
        : [];
  
      const now = new Date();
  
      // 🔥 Fetch only relevant timers (DB-level filtering)
      const timers = await Timer.find({
        shop,
        status: "ACTIVE",
        $or: [
          { targetType: "ALL_PRODUCTS" },
          {
            targetType: "SPECIFIC_PRODUCTS",
            targetIds: productId, // direct match
          },
          {
            targetType: "SPECIFIC_COLLECTIONS",
            targetIds: { $in: collectionGids },
          },
        ],
      }).lean();
  
      let matchedTimer = null;
  
      for (const timer of timers) {
        // 🕒 Combine date + time
        const startAt = combineDateTime(timer.startDate, timer.startTime);
        const endAt = combineDateTime(timer.endDate, timer.endTime);
  
        // ⏱ Skip if not active in time window
        if (now < startAt || now > endAt) continue;
  
        // 🎯 Target matching
        if (timer.targetType === "ALL_PRODUCTS") {
          matchedTimer = timer;
          break;
        }
  
        if (
          timer.targetType === "SPECIFIC_PRODUCTS" &&
          timer.targetIds.includes(productId)
        ) {
          matchedTimer = timer;
          break;
        }
  
        if (
          timer.targetType === "SPECIFIC_COLLECTIONS" &&
          collectionGids.some((id) => timer.targetIds.includes(id))
        ) {
          matchedTimer = timer;
          break;
        }
      }
  
      // 🧾 Return minimal payload for widget
      if (!matchedTimer) {
        return res.json(null);
      }
  
      const startAt = combineDateTime(
        matchedTimer.startDate,
        matchedTimer.startTime
      );
  
      const endAt = combineDateTime(
        matchedTimer.endDate,
        matchedTimer.endTime
      );
  
      return res.json({
        id: matchedTimer._id,
        type: "fixed", // or evergreen later
        startAt,
        endAt,
        color: matchedTimer.color,
        text: matchedTimer.promotionDescription,
        size: matchedTimer.timerSize,
        position: matchedTimer.timerPosition,
        urgency: matchedTimer.urgencyNotification,
      });
    } catch (error) {
      console.error("Timer API error:", error);
      return res.status(500).json(null); // fail silently for storefront
    }
  });



export default router;
