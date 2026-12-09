
import OwnerModel from "./owner.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const ownerCookieOptions = {
  httpOnly: true,
  secure: process.env.ENVIRONMENT !== "DEV",
  sameSite: process.env.ENVIRONMENT === "DEV" ? "lax" : "none",
  path: "/",
  maxAge: 24 * 60 * 60 * 1000,
};

const createOwnerToken = (owner) => {
  return jwt.sign(
    {
      ownerId: owner._id,
      userId: owner.owner,
    },
    process.env.AUTH_SECRET,
    { expiresIn: "1d" }
  );
};

export const createBusiness = async (req, res) => {
  try {
    const { businessname, ownerpassword } = req.body;

    if (!businessname || !ownerpassword) {
      return res.status(400).json({
        message: "Business name and owner password are required",
      });
    }

    if (ownerpassword.length < 6) {
      return res.status(400).json({
        message: "Owner password must be at least 6 characters",
      });
    }

    const existingOwner = await OwnerModel.findOne({
      owner: req.user.id,
    });

    if (existingOwner) {
      return res.status(409).json({
        message: "You have already registered a business",
      });
    }

    const owner = new OwnerModel({
      owner: req.user.id,
      businessname: businessname.trim(),
      ownerpassword,
    });

    await owner.save();

    return res.status(201).json({
      message: "Business registered successfully",
      businessId: owner._id,
      businessname: owner.businessname,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const ownerLogin = async (req, res) => {
  try {
    const { ownerpassword } = req.body;

    if (!ownerpassword) {
      return res.status(400).json({
        message: "Owner password is required",
      });
    }

    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    });

    if (!owner) {
      return res.status(404).json({
        message: "Business not registered",
      });
    }

    const passwordMatched = await bcrypt.compare(
      ownerpassword,
      owner.ownerpassword
    );

    if (!passwordMatched) {
      return res.status(401).json({
        message: "Incorrect owner password",
      });
    }

    const token = createOwnerToken(owner);

    res.cookie("ownerAuthToken", token, ownerCookieOptions);

    return res.status(200).json({
      message: "Owner login successful",
      businessId: owner._id,
      businessname: owner.businessname,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const checkOwner = async (req, res) => {
  try {
    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    }).select("_id businessname");

    return res.status(200).json({
      registered: Boolean(owner),
      business: owner
        ? {
            id: owner._id,
            businessname: owner.businessname,
          }
        : null,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const verifyOwnerSession = async (req, res) => {
  try {
    const owner = await OwnerModel.findById(
      req.owner.ownerId
    ).select("_id businessname");

    if (!owner) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    return res.status(200).json({
      authenticated: true,
      ownerId: owner._id,
      businessId: owner._id,
      businessname: owner.businessname,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const addService = async (req, res) => {
  try {
    const { serviceName, duration } = req.body;

    const cleanName = serviceName?.trim();
    const serviceDuration = Number(duration);

    if (!cleanName || !Number.isFinite(serviceDuration) || serviceDuration < 1) {
      return res.status(400).json({
        message: "Enter a service name and valid duration",
      });
    }

    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    });

    if (!owner) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    const duplicateService = owner.services.some(
      (service) =>
        service.serviceName.toLowerCase() === cleanName.toLowerCase()
    );

    if (duplicateService) {
      return res.status(409).json({
        message: "This service already exists",
      });
    }

    owner.services.push({
      serviceName: cleanName,
      duration: serviceDuration,
    });

    await owner.save();

    const newService = owner.services[owner.services.length - 1];

    return res.status(201).json({
      message: "Service added successfully",
      service: newService,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const getServices = async (req, res) => {
  try {
    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    }).select("services");

    if (!owner) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    return res.status(200).json({
      services: owner.services,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const deleteService = async (req, res) => {
  try {
    const { serviceId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        message: "Invalid service ID",
      });
    }

    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    });

    if (!owner) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    const service = owner.services.id(serviceId);

    if (!service) {
      return res.status(404).json({
        message: "Service not found",
      });
    }

    owner.services.pull(serviceId);
    await owner.save();

    return res.status(200).json({
      message: "Service deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

// Worker management
export const addWorker = async (req, res) => {
  try {
    const { name, serviceId } = req.body;
    const cleanName = name?.trim();

    if (!cleanName || !serviceId) {
      return res.status(400).json({
        message: "Worker name and service are required",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(serviceId)) {
      return res.status(400).json({
        message: "Invalid service ID",
      });
    }

    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    });

    if (!owner) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    const serviceExists = owner.services.id(serviceId);

    if (!serviceExists) {
      return res.status(404).json({
        message: "Selected service does not exist",
      });
    }

    owner.workers.push({
      name: cleanName,
      serviceId,
      active: true,
    });

    await owner.save();

    const worker = owner.workers[owner.workers.length - 1];

    return res.status(201).json({
      message: "Worker added successfully",
      worker,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const getWorkers = async (req, res) => {
  try {
    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    }).select("workers services");

    if (!owner) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    const workers = owner.workers.map((worker) => {
      const service = owner.services.id(worker.serviceId);

      return {
        _id: worker._id,
        name: worker.name,
        serviceId: worker.serviceId,
        serviceName: service?.serviceName || "Service removed",
        active: worker.active,
      };
    });

    return res.status(200).json({
      workers,
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};

export const deleteWorker = async (req, res) => {
  try {
    const { workerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(workerId)) {
      return res.status(400).json({
        message: "Invalid worker ID",
      });
    }

    const owner = await OwnerModel.findOne({
      owner: req.user.id,
    });

    if (!owner) {
      return res.status(404).json({
        message: "Business not found",
      });
    }

    const worker = owner.workers.id(workerId);

    if (!worker) {
      return res.status(404).json({
        message: "Worker not found",
      });
    }

    owner.workers.pull(workerId);
    await owner.save();

    return res.status(200).json({
      message: "Worker deleted successfully",
    });
  } catch (err) {
    return res.status(500).json({
      message: err.message,
    });
  }
};
