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
    if (!value) return "N/A";
    const parsedDate = new Date(value);
    if (Number.isNaN(parsedDate.getTime())) return "N/A";
    return parsedDate.toLocaleDateString();
  };

  return (
    <Page fullWidth>
      <TitleBar title="Countdown Timers" />
      <Stack alignment="center" distribution="equalSpacing">  
        <Heading>Countdown Timer Manager</Heading>
        <Button variant="primary" onClick={() => navigate("/timers/new")}>Add Timer</Button>
      </Stack>
      <Layout>
        <Layout.Section>
          {isLoading ? (
            <Box
              background="bg-surface"
              borderColor="border"
              borderRadius="300"
              borderWidth="025"
              padding="400"
            >
              <div style={{ display: "flex", justifyContent: "center" }}>
                <Spinner accessibilityLabel="Loading timers" size="large" />
              </div>
            </Box>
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
            <Box
              background="bg-surface"
              borderColor="border"
              borderRadius="300"
              borderWidth="025"
              padding="400"
            >
              <Text as="p" variant="bodyMd">
                No timers found. Create your first timer to see it here.
              </Text>
            </Box>
          ) : null}

          {!isLoading && !error
            ? timers.map((timer) => (
                <Box
                  key={timer._id}
                  background="bg-surface"
                  borderColor="border"
                  borderRadius="300"
                  borderWidth="025"
                  padding="400"
                >
                  <div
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
                  </div>

                  <div style={{ marginTop: "12px" }}>
                    <Text as="p" variant="bodyMd">
                      {timer.promotionDescription || "No promotion text"}
                    </Text>
                  </div>

                  <div style={{ marginTop: "12px" }}>
                    <Text as="p" variant="bodySm">
                      Start: {formatDate(timer.startDate)} {timer.startTime} |
                      End: {formatDate(timer.endDate)} {timer.endTime}
                    </Text>
                    <Text as="p" variant="bodySm">
                      Position: {timer.timerPosition} | Size: {timer.timerSize}
                    </Text>
                    <Text as="p" variant="bodySm">
                      Target: {timer.targetType} ({timer.targetIds?.length || 0}{" "}
                      selected)
                    </Text>
                  </div>
                </Box>
              ))
            : null}
        </Layout.Section>
      </Layout>
    </Page>
  );
}
