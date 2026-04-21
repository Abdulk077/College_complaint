import express from "express";
import {
    createComplaint,
    getComplaints,
    updateStatus,
} from "../controller/compain.controller.js";
import {
    protect,
    onlyStudent,
    onlyStaffOrAdmin,
} from "../middleware/auth.midlleare.js";

const router = express.Router();

// 1. Everyone must be logged in
router.use(protect);

// 2. Only Students can POST
router.post("/", onlyStudent, createComplaint);

// 3. Everyone can GET, but the Controller filters what they see
router.get("/", getComplaints);

// 4. Only Staff or Admin can PATCH status
router.patch("/:complaintId/status", onlyStaffOrAdmin, updateStatus);

export default router;
