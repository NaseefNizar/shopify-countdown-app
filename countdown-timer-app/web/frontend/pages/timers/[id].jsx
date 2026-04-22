import { useState, useEffect, useCallback } from "react";
import {
  Modal,
  Form,
  FormLayout,
  TextField,
  Select,
  Button,
  ColorPicker,
  hsbToRgb,
  rgbToHsb,
  ChoiceList,
  Text,
  Spinner,
  Box,
} from "@shopify/polaris";
import { useAppBridge } from "@shopify/app-bridge-react";
import { useNavigate, useParams } from "react-router-dom";

export default function EditTimerPage() {
  const shopify = useAppBridge();
  const navigate = useNavigate();
  const { id } = useParams();

  console.log(id);
  

  const [isLoading, setIsLoading] = useState(true);
  const [formData, setFormData] = useState({
    timerName: "",
    timerPosition: "TOP",
    timerSize: "MEDIUM",
    promotionDescription: "",
    startDate: "",
    startTime: "00:00",
    endDate: "",
    endTime: "23:59",
    color: {
      hue: 0,
      brightness: 1,
      saturation: 1,
    },
    targetType: "ALL_PRODUCTS",
    targetIds: [],
    targetLabels: [],
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // ✅ Fetch existing timer data
  useEffect(() => {
    const fetchTimer = async () => {
      try {
        const response = await fetch(`/api/timers/${id}`);
        if (!response.ok) throw new Error("Failed to fetch timer");

        const timer = await response.json();

        // Parse datetime fields
        const startDateTime = new Date(timer.startTime);
        const endDateTime = new Date(timer.endTime);

        // Convert RGB color to HSB
        let colorHsb = { hue: 0, brightness: 1, saturation: 1 };
        if (timer.color) {
          const rgbMatch = timer.color.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
          if (rgbMatch) {
            colorHsb = rgbToHsb({
              red: parseInt(rgbMatch[1]),
              green: parseInt(rgbMatch[2]),
              blue: parseInt(rgbMatch[3]),
            });
          }
        }

        setFormData({
          timerName: timer.timerName || "",
          timerPosition: timer.timerPosition || "TOP",
          timerSize: timer.timerSize || "MEDIUM",
          promotionDescription: timer.promotionDescription || "",
          startDate: startDateTime.toISOString().split("T")[0],
          startTime: startDateTime.toTimeString().slice(0, 5),
          endDate: endDateTime.toISOString().split("T")[0],
          endTime: endDateTime.toTimeString().slice(0, 5),
          color: colorHsb,
          targetType: timer.targetType || "ALL_PRODUCTS",
          targetIds: timer.targetIds || [],
          targetLabels: [], // We don't store labels, so leave empty
        });

        setIsLoading(false);
      } catch (error) {
        shopify.toast.show("Failed to load timer", { isError: true });
        navigate("/");
      }
    };

    fetchTimer();
  }, [id, navigate, shopify]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const validateForm = () => {
    const errors = {};

    if (!formData.timerName.trim()) {
      errors.timerName = "Timer name is required";
    }

    if (!formData.promotionDescription.trim()) {
      errors.promotionDescription = "Promotion text is required";
    }

    if (!formData.startDate) {
      errors.startDate = "Start date is required";
    }

    if (!formData.endDate) {
      errors.endDate = "End date is required";
    }

    const start = new Date(`${formData.startDate}T${formData.startTime}`);
    const end = new Date(`${formData.endDate}T${formData.endTime}`);

    if (start >= end) {
      errors.endDate = "End must be after start";
    }

    if (
      formData.targetType !== "ALL_PRODUCTS" &&
      formData.targetIds.length === 0
    ) {
      errors.targetIds = "Select at least one item";
    }

    return errors;
  };

  const handleOpenResourcePicker = useCallback(async () => {
    const resourceType =
      formData.targetType === "SPECIFIC_PRODUCTS" ? "product" : "collection";

    try {
      const result = await shopify.resourcePicker({
        type: resourceType,
        multiple: true,
        selectionIds: formData.targetIds.map((id) => ({ id })),
      });

      const selection = result?.selection || [];

      handleChange(
        "targetIds",
        selection.map((item) => item.id)
      );

      handleChange(
        "targetLabels",
        selection.map((item) => item.title || item.handle || item.id)
      );
    } catch {}
  }, [formData.targetType, formData.targetIds, shopify]);

  const handleSubmit = useCallback(async () => {
    const validationErrors = validateForm();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setIsSubmitting(true);
    shopify.loading(true);

    try {
      const rgb = hsbToRgb(formData.color);
      const cssColor = `rgb(${rgb.red}, ${rgb.green}, ${rgb.blue})`;

      const startDateTime = new Date(
        `${formData.startDate}T${formData.startTime}`
      );
      const endDateTime = new Date(`${formData.endDate}T${formData.endTime}`);

      const response = await fetch(`/api/timers/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          timerName: formData.timerName,
          timerPosition: formData.timerPosition,
          timerSize: formData.timerSize,
          promotionDescription: formData.promotionDescription,
          startTime: startDateTime.toISOString(),
          endTime: endDateTime.toISOString(),
          color: cssColor,
          targetType: formData.targetType,
          targetIds: formData.targetIds,
          status: "ACTIVE",
        }),
      });

      if (response.ok) {
        shopify.toast.show("Timer updated successfully");
        navigate("/");
      } else {
        const errorData = await response.json();
        shopify.toast.show(errorData.error || "Failed to update timer", {
          isError: true,
        });
      }
    } catch (err) {
      shopify.toast.show("Network error occurred", { isError: true });
    } finally {
      setIsSubmitting(false);
      shopify.loading(false);
    }
  }, [formData, id, navigate, shopify]);

  const handleDelete = useCallback(async () => {
    if (!confirm("Are you sure you want to delete this timer?")) {
      return;
    }

    setIsDeleting(true);
    shopify.loading(true);

    try {
      const response = await fetch(`/api/timers/${id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        shopify.toast.show("Timer deleted successfully");
        navigate("/");
      } else {
        shopify.toast.show("Failed to delete timer", { isError: true });
      }
    } catch (err) {
      shopify.toast.show("Network error occurred", { isError: true });
    } finally {
      setIsDeleting(false);
      shopify.loading(false);
    }
  }, [id, navigate, shopify]);

  if (isLoading) {
    return (
      <Modal
        open={true}
        onClose={() => navigate("/")}
        title="Edit Timer"
        loading
      >
        <Modal.Section>
          <Box padding="400">
            <div style={{ display: "flex", justifyContent: "center" }}>
              <Spinner size="large" />
            </div>
          </Box>
        </Modal.Section>
      </Modal>
    );
  }

  return (
    <Modal
      open={true}
      onClose={() => navigate("/")}
      title="Edit Timer"
      primaryAction={{
        content: "Save",
        loading: isSubmitting,
        onAction: handleSubmit,
      }}
      secondaryActions={[
        {
          content: "Cancel",
          onAction: () => navigate("/"),
        },
      ]}
    >
      <Modal.Section>
        <Form onSubmit={handleSubmit}>
          <FormLayout>
            <TextField
              label="Timer name"
              value={formData.timerName}
              onChange={(val) => handleChange("timerName", val)}
              error={errors.timerName}
            />

            <TextField
              label="Promotion text"
              value={formData.promotionDescription}
              onChange={(val) => handleChange("promotionDescription", val)}
              error={errors.promotionDescription}
            />

            <Text variant="headingMd" as="h3">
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
              selected={[formData.targetType]}
              onChange={(selected) => {
                handleChange("targetType", selected[0]);
                handleChange("targetIds", []);
                handleChange("targetLabels", []);
              }}
            />

            {formData.targetType !== "ALL_PRODUCTS" && (
              <>
                <Button onClick={handleOpenResourcePicker}>
                  Select{" "}
                  {formData.targetType === "SPECIFIC_PRODUCTS"
                    ? "products"
                    : "collections"}
                </Button>

                {errors.targetIds && (
                  <Text tone="critical">{errors.targetIds}</Text>
                )}

                {formData.targetIds.length > 0 && (
                  <Text>
                    {formData.targetIds.length}{" "}
                    {formData.targetType === "SPECIFIC_PRODUCTS"
                      ? "product(s)"
                      : "collection(s)"}{" "}
                    selected
                  </Text>
                )}
              </>
            )}

            <FormLayout.Group>
              <TextField
                label="Start Date (YYYY-MM-DD)"
                type="date"
                value={formData.startDate}
                onChange={(val) => handleChange("startDate", val)}
                error={errors.startDate}
              />
              <TextField
                label="Start Time (HH:mm)"
                type="time"
                value={formData.startTime}
                onChange={(val) => handleChange("startTime", val)}
                error={errors.startTime}
              />
            </FormLayout.Group>

            <FormLayout.Group>
              <TextField
                label="End Date (YYYY-MM-DD)"
                type="date"
                value={formData.endDate}
                onChange={(val) => handleChange("endDate", val)}
                error={errors.endDate}
              />
              <TextField
                label="End Time (HH:mm)"
                type="time"
                value={formData.endTime}
                onChange={(val) => handleChange("endTime", val)}
                error={errors.endTime}
              />
            </FormLayout.Group>

            <FormLayout.Group>
              <Select
                label="Position"
                options={[
                  { label: "Top Bar", value: "TOP" },
                  { label: "Bottom Bar", value: "BOTTOM" },
                  { label: "Inline", value: "INLINE" },
                ]}
                value={formData.timerPosition}
                onChange={(val) => handleChange("timerPosition", val)}
              />

              <Select
                label="Size"
                options={[
                  { label: "Small", value: "SMALL" },
                  { label: "Medium", value: "MEDIUM" },
                  { label: "Large", value: "LARGE" },
                ]}
                value={formData.timerSize}
                onChange={(val) => handleChange("timerSize", val)}
              />
            </FormLayout.Group>

            <ColorPicker
              color={formData.color}
              onChange={(val) => handleChange("color", val)}
            />
          </FormLayout>
        </Form>
      </Modal.Section>
    </Modal>
  );
}