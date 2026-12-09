
import { Router } from "express";

import {
  getPublicBusiness,
  joinQueue,
  getOwnerQueue,
  callNextCustomer,
  completeQueueItem,
} from "./queue.controllers.js";

import { verifyToken } from "../middleware/auth.middleware.js";
import { verifyOwnerToken } from "../middleware/owner.middleware.js";

const queueRouter = Router();

// Customer routes — public, no login required
queueRouter.get("/business/:businessId", getPublicBusiness);

queueRouter.post(
  "/business/:businessId/join",
  joinQueue
);

// Owner routes — owner must be logged in
queueRouter.get(
  "/owner",
  verifyToken,
  verifyOwnerToken,
  getOwnerQueue
);

queueRouter.post(
  "/owner/call-next",
  verifyToken,
  verifyOwnerToken,
  callNextCustomer
);

queueRouter.patch(
  "/owner/:queueId/complete",
  verifyToken,
  verifyOwnerToken,
  completeQueueItem
);

export default queueRouter;
