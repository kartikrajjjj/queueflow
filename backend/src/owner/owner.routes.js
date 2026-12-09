
import { Router } from "express";

import {
  createBusiness,
  ownerLogin,
  addService,
  verifyOwnerSession,
  checkOwner,
  getServices,
  deleteService,
  addWorker,
  getWorkers,
  deleteWorker,
} from "./owner.controllers.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { verifyOwnerToken } from "../middleware/owner.middleware.js";

const ownerRouter = Router();

// Business registration and owner login
ownerRouter.post("/create", verifyToken, createBusiness);
ownerRouter.post("/ownerlogin", verifyToken, ownerLogin);

// Check business registration
ownerRouter.get("/status", verifyToken, checkOwner);

// Services
ownerRouter.get(
  "/services",
  verifyToken,
  verifyOwnerToken,
  getServices
);

ownerRouter.post(
  "/add",
  verifyToken,
  verifyOwnerToken,
  addService
);

ownerRouter.delete(
  "/services/:serviceId",
  verifyToken,
  verifyOwnerToken,
  deleteService
);

// Workers
ownerRouter.get(
  "/workers",
  verifyToken,
  verifyOwnerToken,
  getWorkers
);

ownerRouter.post(
  "/workers",
  verifyToken,
  verifyOwnerToken,
  addWorker
);

ownerRouter.delete(
  "/workers/:workerId",
  verifyToken,
  verifyOwnerToken,
  deleteWorker
);

// Owner session verification
ownerRouter.get(
  "/verify-session",
  verifyOwnerToken,
  verifyOwnerSession
);

export default ownerRouter;
