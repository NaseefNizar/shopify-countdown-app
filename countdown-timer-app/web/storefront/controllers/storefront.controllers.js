export const getActiveTimers = async (req, res) => {
  try {
    const { productId, collectionId, shop } = req.query;

    if (!shop) {
      return res.status(400).json({ error: "Missing shop" });
    }

    const now = new Date();

    // ✅ Fetch only ACTIVE timers
    const timers = await timer
      .find({
        shop,
        startTime: { $lte: now },
        endTime: { $gte: now },
      })
      .lean();

    if (!timers.length) {
      return res.json(null);
    }

    const collectionsArray = collectionId ? collectionId.split(",") : [];

    // 🧠 Priority map
    const priorityOrder = {
      SPECIFIC_PRODUCTS: 1,
      ALL_PRODUCTS: 2,
      SPECIFIC_COLLECTIONS: 3,
    };

    // ✅ Sort by priority (ensures consistent result)
    timers.sort(
      (a, b) => priorityOrder[a.targetType] - priorityOrder[b.targetType],
    );

    // ✅ Find first matching timer based on priority
    const matchedTimer = timers.find((t) => {
      if (t.targetType === "ALL_PRODUCTS") {
        return true;
      }

      if (
        t.targetType === "SPECIFIC_PRODUCTS" &&
        productId &&
        t.targetIds.includes(productId)
      ) {
        return true;
      }

      if (
        t.targetType === "SPECIFIC_COLLECTIONS" &&
        collectionsArray.length &&
        t.targetIds.some((id) => collectionsArray.includes(id))
      ) {
        return true;
      }

      return false;
    });

    // ❌ No match
    if (!matchedTimer) {
      return res.json(null);
    }

    // ✅ Response
    return res.json({
      id: matchedTimer._id,
      timerName: matchedTimer.timerName,
      text: matchedTimer.promotionDescription,
      color: matchedTimer.color,
      startAt: matchedTimer.startTime,
      endAt: matchedTimer.endTime,
      timerSize: matchedTimer.timerSize,
      timerPosition: matchedTimer.timerPosition,
      urgencyNotification: matchedTimer.urgencyNotification,
    });
  } catch (error) {
    console.error("Timer API error:", error);
    return res.status(500).json({ error: "Server error" });
  }
};

export const timerImpression = async (req, res) => {
  try {
    async (req, res) => {
      const { timerId } = req.body;

      await timer.findByIdAndUpdate(timerId, {
        $inc: { impressions: 1 },
      });

      res.sendStatus(200);
    };
  } catch (error) {
    console.error("Timer impression API error:", error);
    return res.status(500).json({ error: "Server error" });
  }
};
