
import mongoose from "mongoose";
import OwnerModel from "../owner/owner.model.js";
import QueueModel from "./queue.model.js";

const getTodayRange = () => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
};

// Public: customer loads business information and services
export const getPublicBusiness = async (req, res) => {
  try {
    const { businessId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(businessId)) {
      return res.status(400).json({
        message: "Invalid business ID",
      });
    }

    const business = await OwnerModel.findById(businessId).select(
      "businessname services"
    );

    if (!business) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    return res.status(200).json({
      businessId: business._id,
      businessname: business.businessname,
      services: business.services,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Public: customer joins a service queue
export const joinQueue = async (req, res) => {
  try {
    const { businessId } = req.params;
    const { customerName, serviceId } = req.body;

    const cleanName = customerName?.trim();

    if (!mongoose.Types.ObjectId.isValid(businessId)) {
      return res.status(400).json({
        message: "Invalid business ID",
      });
    }

    if (!cleanName || !serviceId) {
      return res.status(400).json({
        message: "Customer name and service are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        message: "Invalid service ID",
      });
    }

    const business = await OwnerModel.findById(businessId);

    if (!business) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    const service = business.services.id(serviceId);

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    const { start, end } = getTodayRange();

    const todayCount = await QueueModel.countDocuments({
      businessId: business._id,
      serviceId: service._id,
      createdAt: {
        $gte: start,
        $lt: end,
      },
    });

    const queueEntry = await QueueModel.create({
      businessId: business._id,
      serviceId: service._id,
      serviceName: service.serviceName,
      customerName: cleanName,
      tokenNumber: todayCount + 1,
      status: "WAITING",
    });

    return res.status(201).json({
      message: "You have joined the queue",
      token: queueEntry.tokenNumber,
      customerName: queueEntry.customerName,
      serviceName: queueEntry.serviceName,
      queueId: queueEntry._id,
      status: queueEntry.status,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Owner: view today's queue
export const getOwnerQueue = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const queue = await QueueModel.find({
      businessId: req.owner.ownerId,
      createdAt: {
        $gte: start,
        $lt: end,
      },
    }).sort({ createdAt: 1 });

    return res.status(200).json({
      queue,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Owner: call the next waiting customer
export const callNextCustomer = async (req, res) => {
  try {
    const { start, end } = getTodayRange();

    const nextCustomer = await QueueModel.findOne({
      businessId: req.owner.ownerId,
      status: "WAITING",
      createdAt: {
        $gte: start,
        $lt: end,
      },
    }).sort({ createdAt: 1 });

    if (!nextCustomer) {
      return res.status(404).json({
        message: "No waiting customers",
      });
    }

    nextCustomer.status = "CALLED";
    await nextCustomer.save();

    return res.status(200).json({
      message: "Customer called",
      customer: nextCustomer,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Owner: mark a queue entry completed
export const completeQueueItem = async (req, res) => {
  try {
    const { queueId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(queueId)) {
      return res.status(400).json({
        message: "Invalid queue ID",
      });
    }

    const queueItem = await QueueModel.findOne({
      _id: queueId,
      businessId: req.owner.ownerId,
    });

    if (!queueItem) {
      return res.status(404).json({
        message: "Queue entry not found",
      });
    }

    queueItem.status = "COMPLETED";
    await queueItem.save();

    return res.status(200).json({
      message: "Customer marked as completed",
      customer: queueItem,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};
