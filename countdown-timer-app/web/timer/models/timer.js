import mongoose from "mongoose";

const timerSchema = new mongoose.Schema(
  {
    shop: {
      type: String,
      required: true,
      index: true, // multi-tenant isolation
    },

    timerName: {
      type: String,
      required: true,
      trim: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    startTime: {
      type: String,
      required: true, // format: "HH:mm"
    },

    endDate: {
      type: Date,
      required: true,
    },

    endTime: {
      type: String,
      required: true, // format: "HH:mm"
    },

    promotionDescription: {
      type: String,
      default: "",
    },

    timerSize: {
      type: String,
      enum: ["SMALL", "MEDIUM", "LARGE"],
      default: "MEDIUM",
    },

    timerPosition: {
      type: String,
      enum: ["TOP", "BOTTOM", "INLINE"],
      default: "TOP",
    },

    status: {
      type: String,
      enum: ["ACTIVE", "SCHEDULED", "EXPIRED"],
      default: "ACTIVE",
    },

    urgencyNotification: {
      type: Boolean,
      default: false,
    },

    color: {
      type: String,
      default: "#ff0000",
    },

    targetType: {
      type: String,
      required: true,
      enum: ["ALL_PRODUCTS", "SPECIFIC_PRODUCTS", "SPECIFIC_COLLECTIONS"],
      default: "ALL_PRODUCTS",
    },

    targetIds: {
      type: [String],
      default: [],
      validate: {
        validator(value) {
          if (this.targetType === "ALL_PRODUCTS") {
            return value.length === 0;
          }
          return value.length > 0;
        },
        message:
          "targetIds must be empty for ALL_PRODUCTS and non-empty for specific targeting.",
      },
    },
  },
  {
    timestamps: true,
  },
);

// timerSchema.index({ shop: 1, status: 1, targetType: 1 });

export default mongoose.model("Timer", timerSchema);
