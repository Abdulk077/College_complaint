// middleware/authMiddleware.js
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config/env.js";

// Layer 1: Verify Token & Get User Data
export const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // { id, role, category, username }
    next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized token" });
  }
};

// Layer 2: Role Gatekeepers
export const onlyStudent = (req, res, next) => {
  if (req.user.role !== "STUDENT") {
    return res
      .status(403)
      .json({ message: "Only students can perform this action" });
  }
  next();
};

export const onlyStaffOrAdmin = (req, res, next) => {
  if (req.user.role !== "STAFF" && req.user.role !== "ADMIN") {
    return res
      .status(403)
      .json({ message: "Access denied. Staff or Admin only." });
  }
  next();
};
