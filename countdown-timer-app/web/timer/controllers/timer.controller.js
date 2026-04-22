import Timer from "../models/timer.js";

export const createTimer = async (req, res) => {
  try {
    const {
      timerName,
      startDate,
      startTime,
      endDate,
      endTime,
      promotionDescription,
      timerSize,
      timerPosition,
      status,
      urgencyNotification,
      color,
      targetType,
      targetIds,
    } = req.body;

    const timer = await Timer.create({
      timerName,
      startDate,
      startTime,
      endDate,
      endTime,
      promotionDescription,
      timerSize,
      timerPosition,
      status,
      urgencyNotification,
      color,
      targetType,
      targetIds,
      shop: res.locals.shopify.session.shop,
    });

    res.status(201).json(timer);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: errorMsg });
  }
};

export const editTimers = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      timerName,
      timerPosition,
      timerSize,
      promotionDescription,
      startDate,
      startTime,
      endDate,
      endTime,
      color,
      targetType,
      targetIds,
    } = req.body;
    const timer = await Timer.findByIdAndUpdate(
      id,
      {
        timerName,
        timerPosition,
        timerSize,
        promotionDescription,
        startDate,
        startTime,
        endDate,
        endTime,
        color,
        targetType,
        targetIds,
      },
      { new: true },
    );
    res.json(timer);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: errorMsg });
  }
};

export const getTimerById = async (req, res) => {
  try {
    const { id } = req.params;
    const timer = await Timer.findById(id);
    res.json(timer);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: errorMsg });
  }
};

export const getTimers = async (req, res) => {
  try {
    const timers = await Timer.find({ shop: res.locals.shopify.session.shop });
    res.json(timers);
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    res.status(500).json({ error: errorMsg });
  }
};
