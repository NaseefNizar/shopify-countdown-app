import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Page,
  Layout,
  Text,
  Spinner,
  Heading,
  Button,
  Stack,
  Card,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";

export default function HomePage() {
  const navigate = useNavigate();
  const [timers, setTimers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTimers = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/timers");
      if (!response.ok) {
        throw new Error("Failed to fetch timers");
      }

      const data = await response.json();
      setTimers(Array.isArray(data) ? data : []);
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Failed to fetch timers";
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTimers();
  }, [fetchTimers]);

  const formatDate = (value) => {
    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) return "N/A";
    return (
      parsedDate.toLocaleDateString() + " " + parsedDate.toLocaleTimeString()
    );
  };

  return (
    <Page fullWidth gap="400">
      <TitleBar title="Countdown Timers" />
      <s-stack direction="inline" justifyContent="space-between" padding="base">
        <s-heading>Countdown Timer Manager</s-heading>
        <s-button variant="primary" onClick={() => navigate("/timers/new")}>
          Add Timer
        </s-button>
      </s-stack>
      <Layout>
        <Layout.Section>
          {isLoading ? (
            <s-box
              background="bg-surface"
              borderColor="border"
              borderRadius="300"
              borderWidth="025"
              padding="400"
            >
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Spinner accessibilityLabel="Loading timers" size="large" />
              </div>
            </s-box>
          ) : null}

          {!isLoading && error ? (
            <Box
              background="bg-surface"
              borderColor="border"
              borderRadius="300"
              borderWidth="025"
              padding="400"
            >
              <Text as="p" variant="bodyMd" tone="critical">
                {error}
              </Text>
            </Box>
          ) : null}

          {!isLoading && !error && timers.length === 0 ? (
            <s-box>
              <Text as="p" variant="bodyMd" alignment="center">
                No timers found. Create your first timer to see it here.
              </Text>
            </s-box>
          ) : null}

          {!isLoading && !error
            ? timers.map((timer) => (
                <s-box
                  key={timer._id}
                  padding="base"
                  background="base"
                  borderWidth="base"
                  borderColor="base"
                  borderRadius="base"
                >
                  <s-stack
                    direction="inline"
                    justifyContent="space-between"
                    padding="base"
                  >
                    <Box margin="400">
                      <Box
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <Text as="h2" variant="headingMd">
                          {timer.timerName}
                        </Text>
                        <Text as="span" variant="bodySm">
                          {timer.status}
                        </Text>
                      </Box>

                      <Box style={{ marginTop: "12px" }}>
                        <Text as="p" variant="bodyMd">
                          {timer.promotionDescription || "No promotion text"}
                        </Text>
                      </Box>

                      <Box style={{ marginTop: "12px" }}>
                        <Text as="p" variant="bodySm">
                          Start: {formatDate(timer.startTime)} | End:{" "}
                          {formatDate(timer.endTime)}
                        </Text>
                      </Box>
                    </Box>
                    <s-box>
                      <s-button
                        variant="primary"
                        onClick={() => navigate(`/timers/${timer._id}`)}
                      >
                        Edit
                      </s-button>
                    </s-box>
                  </s-stack>
                </s-box>
              ))
            : null}
        </Layout.Section>
      </Layout>
    </Page>
  );
}
