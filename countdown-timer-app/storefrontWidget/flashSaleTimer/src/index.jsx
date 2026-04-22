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

  useEffect(() => {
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

        const interval = setInterval(() => {
          const diff = endTime - Date.now();

          if (diff <= 0) {
            clearInterval(interval);
            setTimeLeft(0);
            return;
          }

          setTimeLeft(diff);
        }, 1000);

        return () => clearInterval(interval);
      })
      .catch((e) => console.log("failed", e));
  }, []);

  useEffect(() => {
  if (!timerData?.id) return;

  const now = Date.now();
  const start = new Date(timerData.startAt).getTime();
  const end = new Date(timerData.endAt).getTime();

  // ✅ only track if timer is actually visible
  if (now < start || now > end) return;

  fetch("/apps/countdown/timer/impression", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ timerId: timerData.id }),
  }).catch(() => {});
}, [timerData]);

  const format = (n) => String(n).padStart(2, "0");

  const hours = format(Math.floor((timeLeft || 0) / 1000 / 60 / 60));
  const minutes = format(Math.floor(((timeLeft || 0) / 1000 / 60) % 60));
  const seconds = format(Math.floor(((timeLeft || 0) / 1000) % 60));

  // 📏 Reserve height based on size
  const heightMap = {
    SMALL: "40px",
    MEDIUM: "56px",
    LARGE: "72px",
  };

  const height = heightMap[timerData?.timerSize] || "56px";

  return (
    <div
      style={{
        height, // ✅ prevents layout shift
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: timerData?.color || "transparent",
        color: "#fff",
        fontWeight: "bold",
        transition: "opacity 0.3s ease",
        opacity: timeLeft ? 1 : 0, // ✅ fade instead of mount/unmount
      }}
    >
      {timerData && timeLeft ? (
        <>
          🔥 {timerData.text} {hours}:{minutes}:{seconds}
        </>
      ) : (
        // invisible placeholder content (keeps layout stable)
        <span style={{ visibility: "hidden" }}>00:00:00</span>
      )}
    </div>
  );
}

render(<App />, document.getElementById("app"));
