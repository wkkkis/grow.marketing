import express from "express";

import { verifyEmployee, verifyToken } from "../middleware/auth.js";
import {
  createSale,
  deleteSale,
  deleteWholeCollection,
  getEmployeeSales,
  getLeadSales,
  getSale,
  getSales,
  updateSale,
} from "../controllers/sale.js";

const router = express.Router();

// GET
router.get("/get/single/:saleId", verifyToken, verifyEmployee, getSale);
router.get("/get/all", verifyToken, verifyEmployee, getSales);
router.get("/get/employee", verifyToken, verifyEmployee, getEmployeeSales);
router.get("/get/lead", verifyToken, verifyEmployee, getLeadSales);

// POST
router.post("/create", verifyToken, verifyEmployee, createSale);

// PUT
router.put("/update/:saleId", verifyToken, verifyEmployee, updateSale);

// DELETE
router.delete("/delete/:saleId", verifyToken, verifyEmployee, deleteSale);
router.delete("/delete-whole-collection", deleteWholeCollection);

export default router;
