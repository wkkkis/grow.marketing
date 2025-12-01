import mongoose from "mongoose";

import User from "../models/user.js";
import {
  validateClientCreate,
  validateClientUpdate,
  sendValidationError,
} from "../middleware/validation.js";

import { createError } from "../utils/error.js";
import {
  recordClientIntegrity,
  getClientHashHistory as fetchClientHashes,
} from "../utils/integrity.js";

// Audit logger for client operations
const auditLog = (action, clientId, userId, metadata = {}) => {
  const timestamp = new Date().toISOString();
  console.log(
    JSON.stringify({
      timestamp,
      action,
      clientId: clientId?.toString(),
      actingUserId: userId?.toString(),
      ...metadata,
    })
  );
};

// Get all clients with optional pagination and filtering
export const getClients = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 50,
      search,
      sortBy = "createdAt",
      sortOrder = "desc",
    } = req.query;

    const query = { role: "client" };

    // Add search functionality
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: "i" } },
        { lastName: { $regex: search, $options: "i" } },
        { username: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sortOptions = { [sortBy]: sortOrder === "asc" ? 1 : -1 };

    const [clients, total] = await Promise.all([
      User.find(query)
        .select("-password")
        .sort(sortOptions)
        .skip(skip)
        .limit(parseInt(limit))
        .lean(),
      User.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      message: "Clients fetched successfully",
      result: clients,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

// Get a single client by ID
export const getClient = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createError(400, "Invalid client ID format"));
    }

    const client = await User.findById(id).select("-password").lean();

    if (!client) {
      return next(createError(404, "Client not found"));
    }

    if (client.role !== "client") {
      return next(createError(400, "Requested user is not a client"));
    }

    res.status(200).json({
      success: true,
      message: "Client fetched successfully",
      result: client,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

// Create a new client with validation
export const createClient = async (req, res, next) => {
  try {
    // Validate request body
    const { isValid, errors } = validateClientCreate(req.body);
    if (!isValid) {
      return sendValidationError(res, errors);
    }

    const { firstName, lastName, username, phone, email, city, CNIC } =
      req.body;

    // Check for duplicate email (if provided)
    if (email) {
      const existingEmail = await User.findOne({ email: email.toLowerCase() });
      if (existingEmail) {
        return sendValidationError(res, {
          email: "Email already exists",
        });
      }
    }

    // Check for duplicate username
    const existingUsername = await User.findOne({
      username: username.toLowerCase(),
    });
    if (existingUsername) {
      return sendValidationError(res, {
        username: "Username already exists",
      });
    }

    // Check for duplicate phone
    const existingPhone = await User.findOne({ phone });
    if (existingPhone) {
      return sendValidationError(res, {
        phone: "Phone number already exists",
      });
    }

    // Create the client
    const clientData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username: username.toLowerCase().trim(),
      phone: phone.trim(),
      email: email ? email.toLowerCase().trim() : "",
      city: city ? city.trim() : "",
      CNIC: CNIC ? CNIC.trim() : "",
      role: "client",
    };

    const newClient = await User.create(clientData);

    // Audit log
    auditLog("CLIENT_CREATED", newClient._id, req.user?._id, {
      username: newClient.username,
      email: newClient.email,
    });

    // Record integrity hash
    try {
      await recordClientIntegrity({
        clientId: newClient._id,
        clientData: newClient.toObject(),
        operation: "create",
      });
    } catch (integrityErr) {
      console.error("Failed to record client integrity:", integrityErr.message);
    }

    // Remove password from response
    const clientResponse = newClient.toObject();
    delete clientResponse.password;

    res.status(201).json({
      success: true,
      message: "Client created successfully",
      result: clientResponse,
    });
  } catch (err) {
    // Handle Mongoose validation errors
    if (err.name === "ValidationError") {
      const errors = {};
      for (const field in err.errors) {
        errors[field] = err.errors[field].message;
      }
      return sendValidationError(res, errors);
    }

    // Handle duplicate key errors
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return sendValidationError(res, {
        [field]: `${field} already exists`,
      });
    }

    next(createError(500, err.message));
  }
};

// Update an existing client with validation
export const updateClient = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createError(400, "Invalid client ID format"));
    }

    // Check if client exists
    const existingClient = await User.findById(id);
    if (!existingClient) {
      return next(createError(404, "Client not found"));
    }

    if (existingClient.role !== "client") {
      return next(createError(400, "Requested user is not a client"));
    }

    // Validate request body
    const { isValid, errors } = validateClientUpdate(req.body);
    if (!isValid) {
      return sendValidationError(res, errors);
    }

    const { firstName, lastName, username, phone, email, city, CNIC } =
      req.body;

    // Check for duplicate email (if being changed)
    if (email && email.toLowerCase() !== existingClient.email) {
      const existingEmail = await User.findOne({
        email: email.toLowerCase(),
        _id: { $ne: id },
      });
      if (existingEmail) {
        return sendValidationError(res, {
          email: "Email already exists",
        });
      }
    }

    // Check for duplicate username (if being changed)
    if (username && username.toLowerCase() !== existingClient.username) {
      const existingUsername = await User.findOne({
        username: username.toLowerCase(),
        _id: { $ne: id },
      });
      if (existingUsername) {
        return sendValidationError(res, {
          username: "Username already exists",
        });
      }
    }

    // Check for duplicate phone (if being changed)
    if (phone && phone !== existingClient.phone) {
      const existingPhone = await User.findOne({
        phone,
        _id: { $ne: id },
      });
      if (existingPhone) {
        return sendValidationError(res, {
          phone: "Phone number already exists",
        });
      }
    }

    // Build update object
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName.trim();
    if (lastName !== undefined) updateData.lastName = lastName.trim();
    if (username !== undefined)
      updateData.username = username.toLowerCase().trim();
    if (phone !== undefined) updateData.phone = phone.trim();
    if (email !== undefined) updateData.email = email.toLowerCase().trim();
    if (city !== undefined) updateData.city = city.trim();
    if (CNIC !== undefined) updateData.CNIC = CNIC.trim();

    // Ensure role stays as client
    updateData.role = "client";

    const updatedClient = await User.findByIdAndUpdate(
      id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select("-password");

    // Audit log
    auditLog("CLIENT_UPDATED", updatedClient._id, req.user?._id, {
      updatedFields: Object.keys(updateData),
    });

    // Record integrity hash
    try {
      await recordClientIntegrity({
        clientId: updatedClient._id,
        clientData: updatedClient.toObject(),
        operation: "update",
      });
    } catch (integrityErr) {
      console.error("Failed to record client integrity:", integrityErr.message);
    }

    res.status(200).json({
      success: true,
      message: "Client updated successfully",
      result: updatedClient,
    });
  } catch (err) {
    // Handle Mongoose validation errors
    if (err.name === "ValidationError") {
      const errors = {};
      for (const field in err.errors) {
        errors[field] = err.errors[field].message;
      }
      return sendValidationError(res, errors);
    }

    // Handle duplicate key errors
    if (err.code === 11000) {
      const field = Object.keys(err.keyPattern)[0];
      return sendValidationError(res, {
        [field]: `${field} already exists`,
      });
    }

    next(createError(500, err.message));
  }
};

// Partial update for a client (alias for PUT with same logic)
export const patchClient = updateClient;

// Delete a client (soft delete by archiving or hard delete)
export const deleteClient = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createError(400, "Invalid client ID format"));
    }

    const client = await User.findById(id);
    if (!client) {
      return next(createError(404, "Client not found"));
    }

    if (client.role !== "client") {
      return next(createError(400, "Requested user is not a client"));
    }

    await User.findByIdAndDelete(id);

    // Audit log
    auditLog("CLIENT_DELETED", id, req.user?._id, {
      username: client.username,
    });

    res.status(200).json({
      success: true,
      message: "Client deleted successfully",
      result: { _id: id },
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

// Get integrity hash history for a client
export const getClientHashHistory = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return next(createError(400, "Invalid client ID format"));
    }

    const client = await User.findById(id);
    if (!client) {
      return next(createError(404, "Client not found"));
    }

    if (client.role !== "client") {
      return next(createError(400, "Requested user is not a client"));
    }

    const hashes = await fetchClientHashes(id);

    res.status(200).json({
      success: true,
      message: "Client hash history retrieved successfully",
      clientId: id,
      hashes: hashes.map((h) => ({
        hash: h.hash,
        createdAt: h.createdAt,
        sequence: h.sequence,
        operation: h.operation,
      })),
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export default {
  getClients,
  getClient,
  createClient,
  updateClient,
  patchClient,
  deleteClient,
  getClientHashHistory,
};
