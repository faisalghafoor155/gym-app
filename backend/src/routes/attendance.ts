/** @format */

import { Router } from "express";
import auth from "../middleware/auth.js";
import validate from "../middleware/validate.js";
import { requireStaff } from "../middleware/requireRole.js";
import { requirePermission } from "../middleware/requirePermission.js";
import { authed } from "../types.js";
import { idParam, checkinSchema, inactiveQuerySchema } from "../schemas.js";
import { getInactive } from "../controllers/inactiveController.js";
import {
  checkin,
  getGymQr,
  getToday,
  getTodayWalkIns,
  getMemberHistory,
} from "../controllers/attendanceController.js";

const router = Router();

router.use(auth);
router.use(requireStaff);
router.post(
  "/checkin",
  requirePermission("canCheckIn"),
  validate(checkinSchema),
  authed(checkin),
);
// The rotating QR members scan with their phones. Same permission as checking
// somebody in at the desk: the screen showing it is a way of doing exactly that.
router.get("/gym-qr", requirePermission("canCheckIn"), authed(getGymQr));
// Paying members who have stopped coming — the list to call before they
// decide not to renew. Ahead of any "/:id" route so it is never read as one.
router.get(
  "/inactive",
  requirePermission("canViewAttendance"),
  validate(inactiveQuerySchema, "query"),
  authed(getInactive),
);
router.get("/today", authed(getToday));
// Day-pass visitors, who come in without an attendance row. Same access as the
// list above: no payment rights needed, and no amounts in the answer.
router.get("/today/walk-ins", authed(getTodayWalkIns));
router.get(
  "/member/:id",
  validate(idParam, "params"),
  authed(getMemberHistory),
);

export default router;
