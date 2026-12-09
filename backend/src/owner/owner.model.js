
import { model, Schema } from "mongoose";
import bcrypt from "bcrypt";

const serviceSchema = new Schema({
  serviceName: {
    type: String,
    required: true,
    trim: true,
  },
  duration: {
    type: Number,
    required: true,
    min: 1,
  },
});

const workerSchema = new Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  serviceId: {
    type: Schema.Types.ObjectId,
    required: true,
  },
  active: {
    type: Boolean,
    default: true,
  },
});

const ownerSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    businessname: {
      type: String,
      required: true,
      trim: true,
    },

    ownerpassword: {
      type: String,
      required: true,
      trim: true,
    },

    services: [serviceSchema],

    workers: [workerSchema],
  },
  { timestamps: true }
);

ownerSchema.pre("save", async function () {
  if (!this.isModified("ownerpassword")) {
    return;
  }

  this.ownerpassword = await bcrypt.hash(
    this.ownerpassword.toString(),
    12
  );
});

const OwnerModel = model("Owner", ownerSchema);

export default OwnerModel;
