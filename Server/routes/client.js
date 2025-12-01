import express from "express";
import {
  getClients,
  getClient,
  createClient,
  updateClient,
  patchClient,
  deleteClient,
  getClientHashHistory,
} from "../controllers/client.js";
import { verifyToken, verifyEmployee, verifyManager } from "../middleware/auth.js";

const router = express.Router();

// All routes require authentication (verifyToken)
// Most routes require at least employee role

// GET /api/clients - Get all clients (with pagination and search)
router.get("/", verifyToken, verifyEmployee, getClients);

// GET /api/clients/:id - Get a single client by ID
router.get("/:id", verifyToken, verifyEmployee, getClient);

// POST /api/clients - Create a new client
router.post("/", verifyToken, verifyEmployee, createClient);

// PUT /api/clients/:id - Update a client (full update)
router.put("/:id", verifyToken, verifyEmployee, updateClient);

// PATCH /api/clients/:id - Update a client (partial update)
router.patch("/:id", verifyToken, verifyEmployee, patchClient);

// DELETE /api/clients/:id - Delete a client (requires manager role)
router.delete("/:id", verifyToken, verifyManager, deleteClient);

// GET /api/clients/:id/hashes - Get integrity hash history for a client
router.get("/:id/hashes", verifyToken, verifyEmployee, getClientHashHistory);

export default router;

