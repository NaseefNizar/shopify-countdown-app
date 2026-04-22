import { render } from "preact";
import { useEffect, useState } from "preact/hooks";

export function App() {
  const [timeLeft, setTimeLeft] = useState(null);
  const [timerData, setTimerData] = useState(null);

  const product =
    window.meta?.product || window.ShopifyAnalytics?.meta?.product;

  const collection =
    window.meta?.collection || window.ShopifyAnalytics?.meta?.collection;

  const productGid = `gid://shopify/Product/${product?.id}`;
  const collectionGid = collection
    ? `gid://shopify/Collection/${collection.id}`
    : null;

  const shop = window.Shopify?.shop;

  const VISITOR_KEY = "shop_timer_visited";
  const isFirstVisit = !localStorage.getItem(VISITOR_KEY);

  // 🧠 Mark user as visited
  useEffect(() => {
    localStorage.setItem(VISITOR_KEY, "1");
  }, []);

  useEffect(() => {
    let interval;

    // 🟢 FIRST VISIT → Evergreen timer
    if (isFirstVisit) {
      const evergreenTimer = {
        id: "evergreen-first-buy",
        timerName: "First Time Buy",
        text: "🎉 Get 25% OFF on your first order",
        color: "#16a34a",
        startAt: Date.now(),
        endAt: Date.now() + 10 * 60 * 1000, // 10 minutes
      };

      setTimerData(evergreenTimer);

      interval = setInterval(() => {
        const diff = evergreenTimer.endAt - Date.now();

        if (diff <= 0) {
          clearInterval(interval);
          setTimeLeft(0);
          return;
        }

        setTimeLeft(diff);
      }, 1000);

      return () => clearInterval(interval);
    }

    // 🔵 RETURNING USER → Fetch backend timers
    if (!productGid || !shop) return;

    fetch(
      `/apps/countdown/timer?productId=${productGid}&shop=${shop}&collectionId=${collectionGid}`,
    )
      .then((res) => res.json())
      .then((data) => {
        if (!data) return;

        setTimerData(data);

        const endTime = new Date(data.endAt).getTime();
        const startTime = new Date(data.startAt).getTime();

        if (Date.now() < startTime || Date.now() > endTime) return;

        interval = setInterval(() => {
          const diff = endTime - Date.now();

          if (diff <= 0) {
            clearInterval(interval);
            setTimeLeft(0);
            return;
          }

          setTimeLeft(diff);
        }, 1000);
      })
      .catch((e) => console.log("failed", e));

    return () => clearInterval(interval);
  }, []);

  // ⏱ Format time
  const format = (n) => String(n).padStart(2, "0");

  const hours = format(Math.floor((timeLeft || 0) / 1000 / 60 / 60));
  const minutes = format(Math.floor(((timeLeft || 0) / 1000 / 60) % 60));
  const seconds = format(Math.floor(((timeLeft || 0) / 1000) % 60));

  return (
    <div
      style={{
        textAlign: "center",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        background: timerData?.color || "transparent",
        color: "#fff",
        fontWeight: "bold",
        transition: "opacity 0.3s ease",
        opacity: timeLeft ? 1 : 0,
        borderRadius: "10px",
        padding: "10px",
      }}
    >
      {timerData && timeLeft ? (
        <>
          <p>{timerData.timerName}</p>
          <p>🔥 {timerData.text}</p>
          <p>
            Offers end in {hours}:{minutes}:{seconds}
          </p>
        </>
      ) : (
        <span style={{ visibility: "hidden" }}>00:00:00</span>
      )}
    </div>
  );
}

render(<App />, document.getElementById("app"));