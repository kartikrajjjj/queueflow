
import { model, Schema } from "mongoose";

const queueSchema = new Schema(
  {
    businessId: {
      type: Schema.Types.ObjectId,
      ref: "Owner",
      required: true,
      index: true,
    },

    serviceId: {
      type: Schema.Types.ObjectId,
      required: true,
    },

    serviceName: {
      type: String,
      required: true,
      trim: true,
    },

    customerName: {
      type: String,
      required: true,
      trim: true,
    },

    tokenNumber: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["WAITING", "CALLED", "COMPLETED"],
      default: "WAITING",
    },

    workerId: {
      type: Schema.Types.ObjectId,
      default: null,
    },

    workerName: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

queueSchema.index({
  businessId: 1,
  serviceId: 1,
  createdAt: 1,
});

const QueueModel = model("Queue", queueSchema);

export default QueueModel;
