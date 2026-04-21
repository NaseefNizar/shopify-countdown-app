import { useState, useCallback } from "react";
import {
  Page,
  Layout,
  Card,
  Form,
  FormLayout,
  TextField,
  Select,
  Button,
  ColorPicker,
  hsbToRgb,
  InlineError,
  DatePicker,
  ChoiceList,
  Text,
} from "@shopify/polaris";
import { useAppBridge } from "@shopify/app-bridge-react";
import { useNavigate } from "react-router-dom";

export default function NewTimerPage() {
  const shopify = useAppBridge();
  const navigate = useNavigate();

  const [timerName, setTimerName] = useState("");
  const [timerPosition, setTimerPosition] = useState("TOP");
  const [timerSize, setTimerSize] = useState("MEDIUM");
  const [promotionDescription, setPromotionDescription] = useState("");
  const [startDate, setStartDate] = useState(
    new Date().toISOString().split("T")[0],
  );
  const [startTime, setStartTime] = useState("00:00");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("23:59");
  const [color, setColor] = useState({
    hue: 0,
    brightness: 1,
    saturation: 1,
  });
  const [targetType, setTargetType] = useState("ALL_PRODUCTS");
  const [targetIds, setTargetIds] = useState([]);
  const [targetLabels, setTargetLabels] = useState([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const handleOpenResourcePicker = useCallback(async () => {
    const resourceType =
      targetType === "SPECIFIC_PRODUCTS" ? "product" : "collection";

    try {
      const result = await shopify.resourcePicker({
        type: resourceType,
        multiple: true,
        selectionIds: targetIds.map((id) => ({ id })),
      });

      const selection = result?.selection || [];
      setTargetIds(selection.map((item) => item.id));
      setTargetLabels(
        selection
          .map((item) => item.title || item.handle || item.id)
          .filter(Boolean),
      );
    } catch (_err) {
      // User cancellation can reject; avoid noisy toasts for expected behavior.
    }
  }, [shopify, targetType, targetIds]);

  const handleSubmit = useCallback(async () => {
    // Basic validation
    const newErrors = {};
    if (!timerName) newErrors.timerName = "Timer name is required";
    if (!startDate) newErrors.startDate = "Start date is required";
    if (!endDate) newErrors.endDate = "End date is required";

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    shopify.loading(true);

    try {
      const rgb = hsbToRgb(color);
      const cssColor = `rgb(${rgb.red}, ${rgb.green}, ${rgb.blue})`;
      const response = await fetch("/api/timers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          timerName,
          timerPosition,
          timerSize,
          promotionDescription,
          startDate,
          startTime,
          endDate,
          endTime,
          targetType,
          targetIds,
          color: cssColor,
          status: "ACTIVE",
        }),
      });

      if (response.ok) {
        shopify.toast.show("Timer created successfully");
        navigate("/");
      } else {
        const errorData = await response.json();
        shopify.toast.show(errorData.error || "Failed to create timer", {
          isError: true,
        });
      }
    } catch (err) {
      shopify.toast.show("Network error occurred", { isError: true });
    } finally {
      setIsSubmitting(false);
      shopify.loading(false);
    }
  }, [
    timerName,
    timerPosition,
    timerSize,
    promotionDescription,
    startDate,
    startTime,
    endDate,
    endTime,
    targetType,
    targetIds,
    shopify,
    navigate,
  ]);

  return (
    <Page
      breadcrumbs={[{ content: "Timers", onAction: () => navigate("/") }]}
      title="Create new Countdown Timer"
    >
      <Layout>
        <Layout.Section>
          <Card sectioned>
            <Form onSubmit={handleSubmit}>
              <FormLayout>
                <TextField
                  label="Timer name"
                  value={timerName}
                  onChange={setTimerName}
                  autoComplete="off"
                  error={errors.timerName}
                  helpText="Only visible to you."
                />

                <TextField
                  label="Promotion text"
                  value={promotionDescription}
                  onChange={setPromotionDescription}
                  autoComplete="off"
                  helpText="Text shown next to the timer (e.g. 'Flash Sale Ends In:')"
                />

                <Card sectioned>
                  <FormLayout>
                    <Text variant="headingMd" as="h2">
                      Targeting
                    </Text>
                    <ChoiceList
                      title="Apply timer to"
                      choices={[
                        { label: "All products", value: "ALL_PRODUCTS" },
                        {
                          label: "Specific products",
                          value: "SPECIFIC_PRODUCTS",
                        },
                        {
                          label: "Specific collections",
                          value: "SPECIFIC_COLLECTIONS",
                        },
                      ]}
                      selected={[targetType]}
                      onChange={(selected) => {
                        setTargetType(selected[0]);
                        setTargetIds([]);
                        setTargetLabels([]);
                      }}
                    />

                    {targetType !== "ALL_PRODUCTS" && (
                      <div>
                        <Button onClick={handleOpenResourcePicker}>
                          Select{" "}
                          {targetType === "SPECIFIC_PRODUCTS"
                            ? "products"
                            : "collections"}
                        </Button>
                        {targetIds.length > 0 && (
                          <div style={{ marginTop: "10px" }}>
                            <Text variant="bodyMd" as="p">
                              {targetIds.length}{" "}
                              {targetType === "SPECIFIC_PRODUCTS"
                                ? "product(s)"
                                : "collection(s)"}{" "}
                              selected.
                            </Text>
                            {targetLabels.length > 0 && (
                              <Text variant="bodySm" as="p">
                                {targetLabels.join(", ")}
                              </Text>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </FormLayout>
                </Card>

                <FormLayout.Group>
                  <TextField
                    label="Start Date (YYYY-MM-DD)"
                    value={startDate}
                    onChange={setStartDate}
                    autoComplete="off"
                    error={errors.startDate}
                  />
                  <TextField
                    label="Start Time (HH:mm)"
                    value={startTime}
                    onChange={setStartTime}
                    autoComplete="off"
                  />
                </FormLayout.Group>

                <FormLayout.Group>
                  <TextField
                    label="End Date (YYYY-MM-DD)"
                    value={endDate}
                    onChange={setEndDate}
                    autoComplete="off"
                    error={errors.endDate}
                  />
                  <TextField
                    label="End Time (HH:mm)"
                    value={endTime}
                    onChange={setEndTime}
                    autoComplete="off"
                  />
                </FormLayout.Group>

                <FormLayout.Group>
                  <Select
                    label="Position"
                    options={[
                      { label: "Top Bar", value: "TOP" },
                      { label: "Bottom Bar", value: "BOTTOM" },
                      { label: "In-line with Product", value: "INLINE" },
                    ]}
                    value={timerPosition}
                    onChange={setTimerPosition}
                  />
                  <Select
                    label="Size"
                    options={[
                      { label: "Small", value: "SMALL" },
                      { label: "Medium", value: "MEDIUM" },
                      { label: "Large", value: "LARGE" },
                    ]}
                    value={timerSize}
                    onChange={setTimerSize}
                  />
                </FormLayout.Group>

                <ColorPicker onChange={setColor} color={color} />

                <Button submit primary loading={isSubmitting}>
                  Save Timer
                </Button>
              </FormLayout>
            </Form>
          </Card>
        </Layout.Section>
      </Layout>
    </Page>
  );
}
