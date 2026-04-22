// @ts-check
import { join } from "path";
import { readFileSync } from "fs";
import express from "express";
import serveStatic from "serve-static";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config();

import shopify from "./shopify.js";
import productCreator from "./product-creator.js";
import PrivacyWebhookHandlers from "./privacy.js";
import { connectDB } from "./db.js";
import timerRoutes from "./timer/routes/timer.routes.js";
import timer from "./timer/models/timer.js";

const PORT = parseInt(
  process.env.BACKEND_PORT || process.env.PORT || "3000",
  10,
);

const STATIC_PATH =
  process.env.NODE_ENV === "production"
    ? `${process.cwd()}/frontend/dist`
    : `${process.cwd()}/frontend/`;

const app = express();

app.get("/test", (req, res) => {
  console.log("TEST API HIT");

  res.json({
    success: true,
    message: "API is working 🚀",
    time: new Date(),
  });
});

// app.get("/test/timer", async (req, res) => {
//   try {
//     const { productId, collectionId, shop } = req.query;

//     if (!shop) {
//       return res.status(400).json({ error: "Missing shop" });
//     }

//     const now = new Date();

//     const timers = await timer.find({
//       shop,
//       startTime: { $lte: now },
//       endTime: { $gte: now },
//     });
//     let matchedTimer = null;

//     // 🥇 PRIORITY 1: SPECIFIC PRODUCT
//     if (productId) {
//       matchedTimer = timers.find(
//         (t) =>
//           t.targetType === "SPECIFIC_PRODUCTS" &&
//           t.targetIds.includes(productId),
//       );
//     }

//     // 🥈 PRIORITY 2: COLLECTION
//     if (!matchedTimer && collectionId) {
//       const collectionsArray = collectionId.split(",");

//       matchedTimer = timers.find(
//         (t) =>
//           t.targetType === "SPECIFIC_COLLECTIONS" &&
//           t.targetIds.some((id) => collectionsArray.includes(id)),
//       );
//     }

//     // 🥉 PRIORITY 3: ALL PRODUCTS
//     if (!matchedTimer) {
//       matchedTimer = timers.find((t) => t.targetType === "ALL_PRODUCTS");
//     }

//     // ❌ No matching timer
//     if (!matchedTimer) {
//       return res.json(null);
//     }

//     // ✅ Convert to Date objects
//     const startAt = new Date(matchedTimer.startTime);
//     const endAt = new Date(matchedTimer.endTime);

//     // ❌ Not started yet
//     if (now < startAt) {
//       return res.json(null);
//     }

//     // ❌ Expired
//     if (now > endAt) {
//       return res.json(null);
//     }

//     // ✅ Final response
//     return res.json({
//       id: matchedTimer._id,
//       text: matchedTimer.promotionDescription,
//       color: matchedTimer.color,
//       startAt,
//       endAt,
//       timerSize: matchedTimer.timerSize,
//       timerPosition: matchedTimer.timerPosition,
//       urgencyNotification: matchedTimer.urgencyNotification,
//     });
//   } catch (error) {
//     console.error("Timer API error:", error);
//     return res.status(500).json({ error: "Server error" });
//   }
// });
// Set up Shopify authentication and webhook handling


app.get("/test/timer", async (req, res) => {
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

    const collectionsArray = collectionId
      ? collectionId.split(",")
      : [];

    // 🧠 Priority map
    const priorityOrder = {
      ALL_PRODUCTS: 1,
      SPECIFIC_PRODUCTS: 2,
      SPECIFIC_COLLECTIONS: 3,
    };

    // ✅ Sort by priority (ensures consistent result)
    timers.sort(
      (a, b) => priorityOrder[a.targetType] - priorityOrder[b.targetType]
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
});



app.get(shopify.config.auth.path, shopify.auth.begin());
app.get(
  shopify.config.auth.callbackPath,
  shopify.auth.callback(),
  shopify.redirectToShopifyOrAppRoot(),
);
app.post(
  shopify.config.webhooks.path,
  shopify.processWebhooks({ webhookHandlers: PrivacyWebhookHandlers }),
);

// If you are adding routes outside of the /api path, remember to
// also add a proxy rule for them in web/frontend/vite.config.js

app.use("/api/*", shopify.validateAuthenticatedSession());

app.use(express.json());

app.get("/api/products/count", async (_req, res) => {
  const client = new shopify.api.clients.Graphql({
    session: res.locals.shopify.session,
  });

  const countData = await client.request(`
    query shopifyProductCount {
      productsCount {
        count
      }
    }
  `);

  res.status(200).send({ count: countData.data.productsCount.count });
});

app.post("/api/products", async (_req, res) => {
  let status = 200;
  let error = null;

  try {
    await productCreator(res.locals.shopify.session);
  } catch (e) {
    console.log(`Failed to process products/create: ${e.message}`);
    status = 500;
    error = e.message;
  }
  res.status(status).send({ success: status === 200, error });
});

app.use("/api/timers", timerRoutes);

app.use("/api", shopify.cspHeaders());
app.use(serveStatic(STATIC_PATH, { index: false }));

app.use("/*", shopify.ensureInstalledOnShop(), async (_req, res, _next) => {
  return res
    .status(200)
    .set("Content-Type", "text/html")
    .send(
      readFileSync(join(STATIC_PATH, "index.html"))
        .toString()
        .replace("%VITE_SHOPIFY_API_KEY%", process.env.SHOPIFY_API_KEY || ""),
    );
});

connectDB();

app.listen(PORT);
