// import { useState, useCallback } from "react";
// import {
//   Page,
//   Layout,
//   Card,
//   Form,
//   FormLayout,
//   TextField,
//   Select,
//   Button,
//   ColorPicker,
//   hsbToRgb,
//   InlineError,
//   DatePicker,
//   ChoiceList,
//   Text,
// } from "@shopify/polaris";
// import { useAppBridge } from "@shopify/app-bridge-react";
// import { useNavigate } from "react-router-dom";

// export default function NewTimerPage() {
//   const shopify = useAppBridge();
//   const navigate = useNavigate();

//   const [timerName, setTimerName] = useState("");
//   const [timerPosition, setTimerPosition] = useState("TOP");
//   const [timerSize, setTimerSize] = useState("MEDIUM");
//   const [promotionDescription, setPromotionDescription] = useState("");
//   const [startDate, setStartDate] = useState(
//     new Date().toISOString().split("T")[0],
//   );
//   const [startTime, setStartTime] = useState("00:00");
//   const [endDate, setEndDate] = useState("");
//   const [endTime, setEndTime] = useState("23:59");
//   const [color, setColor] = useState({
//     hue: 0,
//     brightness: 1,
//     saturation: 1,
//   });
//   const [targetType, setTargetType] = useState("ALL_PRODUCTS");
//   const [targetIds, setTargetIds] = useState([]);
//   const [targetLabels, setTargetLabels] = useState([]);

//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [errors, setErrors] = useState({});

//   const handleOpenResourcePicker = useCallback(async () => {
//     const resourceType =
//       targetType === "SPECIFIC_PRODUCTS" ? "product" : "collection";

//     try {
//       const result = await shopify.resourcePicker({
//         type: resourceType,
//         multiple: true,
//         selectionIds: targetIds.map((id) => ({ id })),
//       });

//       const selection = result?.selection || [];
//       setTargetIds(selection.map((item) => item.id));
//       setTargetLabels(
//         selection
//           .map((item) => item.title || item.handle || item.id)
//           .filter(Boolean),
//       );
//     } catch (_err) {
//       // User cancellation can reject; avoid noisy toasts for expected behavior.
//     }
//   }, [shopify, targetType, targetIds]);

//   const handleSubmit = useCallback(async () => {
//     // Basic validation
//     const newErrors = {};
//     if (!timerName) newErrors.timerName = "Timer name is required";
//     if (!startDate) newErrors.startDate = "Start date is required";
//     if (!endDate) newErrors.endDate = "End date is required";

//     if (Object.keys(newErrors).length > 0) {
//       setErrors(newErrors);
//       return;
//     }

//     setErrors({});
//     setIsSubmitting(true);
//     shopify.loading(true);

//     try {
//       const rgb = hsbToRgb(color);
//       const cssColor = `rgb(${rgb.red}, ${rgb.green}, ${rgb.blue})`;
//       const response = await fetch("/api/timers", {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({
//           timerName,
//           timerPosition,
//           timerSize,
//           promotionDescription,
//           startDate,
//           startTime,
//           endDate,
//           endTime,
//           targetType,
//           targetIds,
//           color: cssColor,
//           status: "ACTIVE",
//         }),
//       });

//       if (response.ok) {
//         shopify.toast.show("Timer created successfully");
//         navigate("/");
//       } else {
//         const errorData = await response.json();
//         shopify.toast.show(errorData.error || "Failed to create timer", {
//           isError: true,
//         });
//       }
//     } catch (err) {
//       shopify.toast.show("Network error occurred", { isError: true });
//     } finally {
//       setIsSubmitting(false);
//       shopify.loading(false);
//     }
//   }, [
//     timerName,
//     timerPosition,
//     timerSize,
//     promotionDescription,
//     startDate,
//     startTime,
//     endDate,
//     endTime,
//     targetType,
//     targetIds,
//     shopify,
//     navigate,
//   ]);

//   return (
//     <Page
//       breadcrumbs={[{ content: "Timers", onAction: () => navigate("/") }]}
//       title="Create new Countdown Timer"
//     >
//       <Layout>
//         <Layout.Section>
//           <Card sectioned>
//             <Form onSubmit={handleSubmit}>
//               <FormLayout>
//                 <TextField
//                   label="Timer name"
//                   value={timerName}
//                   onChange={setTimerName}
//                   autoComplete="off"
//                   error={errors.timerName}
//                   helpText="Only visible to you."
//                 />

//                 <TextField
//                   label="Promotion text"
//                   value={promotionDescription}
//                   onChange={setPromotionDescription}
//                   autoComplete="off"
//                   helpText="Text shown next to the timer (e.g. 'Flash Sale Ends In:')"
//                 />

//                 <Card sectioned>
//                   <FormLayout>
//                     <Text variant="headingMd" as="h2">
//                       Targeting
//                     </Text>
//                     <ChoiceList
//                       title="Apply timer to"
//                       choices={[
//                         { label: "All products", value: "ALL_PRODUCTS" },
//                         {
//                           label: "Specific products",
//                           value: "SPECIFIC_PRODUCTS",
//                         },
//                         {
//                           label: "Specific collections",
//                           value: "SPECIFIC_COLLECTIONS",
//                         },
//                       ]}
//                       selected={[targetType]}
//                       onChange={(selected) => {
//                         setTargetType(selected[0]);
//                         setTargetIds([]);
//                         setTargetLabels([]);
//                       }}
//                     />

//                     {targetType !== "ALL_PRODUCTS" && (
//                       <div>
//                         <Button onClick={handleOpenResourcePicker}>
//                           Select{" "}
//                           {targetType === "SPECIFIC_PRODUCTS"
//                             ? "products"
//                             : "collections"}
//                         </Button>
//                         {targetIds.length > 0 && (
//                           <div style={{ marginTop: "10px" }}>
//                             <Text variant="bodyMd" as="p">
//                               {targetIds.length}{" "}
//                               {targetType === "SPECIFIC_PRODUCTS"
//                                 ? "product(s)"
//                                 : "collection(s)"}{" "}
//                               selected.
//                             </Text>
//                             {targetLabels.length > 0 && (
//                               <Text variant="bodySm" as="p">
//                                 {targetLabels.join(", ")}
//                               </Text>
//                             )}
//                           </div>
//                         )}
//                       </div>
//                     )}
//                   </FormLayout>
//                 </Card>

//                 <FormLayout.Group>
//                   {/* <TextField
//                     label="Start Date (YYYY-MM-DD)"
//                     value={startDate}
//                     onChange={setStartDate}
//                     autoComplete="off"
//                     error={errors.startDate}
//                   /> */}
//                   <s-date-field
//                     label="Start Date (YYYY-MM-DD)"
//                     defaultView="2025-09"
//                     defaultValue="2025-09-01"
//                     error={errors.startDate}
//                     onChange={(e) => setStartDate(e.target.value)}
//                   ></s-date-field>
//                   <TextField
//                     label="Start Time (HH:mm)"
//                     value={startTime}
//                     onChange={setStartTime}
//                     autoComplete="off"
//                   />
//                 </FormLayout.Group>

//                 <FormLayout.Group>
//                   {/* <TextField
//                     label="End Date (YYYY-MM-DD)"
//                     value={endDate}
//                     onChange={setEndDate}
//                     autoComplete="off"
//                     error={errors.endDate}
//                   /> */}
//                   <s-date-field
//                     label="End Date (YYYY-MM-DD)"
//                     defaultView="2025-09"
//                     defaultValue="2025-09-01"
//                     error={errors.endDate}
//                     onChange={(e) => setEndDate(e.target.value)}
//                   ></s-date-field>
//                   <TextField
//                     label="End Time (HH:mm)"
//                     value={endTime}
//                     onChange={setEndTime}
//                     autoComplete="off"
//                   />
//                 </FormLayout.Group>

//                 <FormLayout.Group>
//                   <Select
//                     label="Position"
//                     options={[
//                       { label: "Top Bar", value: "TOP" },
//                       { label: "Bottom Bar", value: "BOTTOM" },
//                       { label: "In-line with Product", value: "INLINE" },
//                     ]}
//                     value={timerPosition}
//                     onChange={setTimerPosition}
//                   />
//                   <Select
//                     label="Size"
//                     options={[
//                       { label: "Small", value: "SMALL" },
//                       { label: "Medium", value: "MEDIUM" },
//                       { label: "Large", value: "LARGE" },
//                     ]}
//                     value={timerSize}
//                     onChange={setTimerSize}
//                   />
//                 </FormLayout.Group>

//                 <ColorPicker onChange={setColor} color={color} />

//                 <s-button
//                   type="submit"
//                   variant="primary"
//                   loading={isSubmitting}
//                 >
//                   Save Timer
//                 </s-button>
//               </FormLayout>
//             </Form>
//           </Card>
//         </Layout.Section>
//       </Layout>
//     </Page>
//   );
// }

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
  ChoiceList,
  Text,
} from "@shopify/polaris";
import { useAppBridge } from "@shopify/app-bridge-react";
import { useNavigate } from "react-router-dom";

export default function NewTimerPage() {
  const shopify = useAppBridge();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    timerName: "",
    timerPosition: "TOP",
    timerSize: "MEDIUM",
    promotionDescription: "",
    startDate: new Date().toISOString().split("T")[0],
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

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // ✅ Validation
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

    if (!formData.startTime) {
      errors.startTime = "Start time is required";
    }

    if (!formData.endTime) {
      errors.endTime = "End time is required";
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

  // ✅ Resource Picker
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
        selection.map((item) => item.id),
      );

      handleChange(
        "targetLabels",
        selection.map((item) => item.title || item.handle || item.id),
      );
    } catch {}
  }, [formData.targetType, formData.targetIds]);

  // ✅ Submit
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

      // ✅ Combine date + time
      const startDateTime = new Date(
        `${formData.startDate}T${formData.startTime}`,
      );

      const endDateTime = new Date(`${formData.endDate}T${formData.endTime}`);

      const { startDate, startTime, endDate, endTime, ...rest } = formData;

      const response = await fetch("/api/timers", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...rest,
          startTime: startDateTime,
          endTime: endDateTime,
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
  }, [formData]);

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
                          <Text>{formData.targetLabels.join(", ")}</Text>
                        )}
                      </>
                    )}
                  </FormLayout>
                </Card>

                <FormLayout.Group>
                  <s-date-field
                    label="Start Date"
                    value={formData.startDate}
                    onChange={(e) => handleChange("startDate", e.target.value)}
                  />
                  <TextField
                    label="Start Time"
                    value={formData.startTime}
                    onChange={(val) => handleChange("startTime", val)}
                    error={errors.startTime}
                  />
                </FormLayout.Group>

                <FormLayout.Group>
                  <s-date-field
                    label="End Date"
                    value={formData.endDate}
                    onChange={(e) => handleChange("endDate", e.target.value)}
                  />
                  <TextField
                    label="End Time"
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

                <Button submit loading={isSubmitting} variant="primary">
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
