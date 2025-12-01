import express from "express";

import { verifyToken } from "../middleware/auth.js";
import {
  changePassword,
  login,
  register,
  sendForgetPasswordOTP,
  setNewPassword,
} from "../controllers/auth.js";

const router = express.Router();

// POST
router.post("/register", register);
router.post("/login", login);
router.put("/change_password", verifyToken, changePassword);
router.put("/forget_password", sendForgetPasswordOTP);
router.put("/newpassword", setNewPassword);

export default router;
