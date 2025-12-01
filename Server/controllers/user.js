import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/user.js";
import Lead from "../models/lead.js";

import { createError } from "../utils/error.js";
import {
  recordClientIntegrity,
  getClientHashHistory,
  verifyClientHash,
} from "../utils/integrity.js";

export const getUsers = async (req, res, next) => {
  try {
    const users = await User.find();
    res.status(200).json({
      result: users,
      message: "users fetched seccessfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const getUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const findedUser = await User.findById(userId);
    if (!findedUser) return next(createError(401, "User not exist"));

    res.status(200).json({
      result: findedUser,
      message: "user fetched seccessfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const filterUser = async (req, res, next) => {
  const { startingDate, endingDate, ...filters } = req.query;
  try {
    let query = await User.find(filters);

    // Check if startingDate is provided and valid
    if (startingDate && isValidDate(startingDate)) {
      const startDate = new Date(startingDate);
      startDate.setHours(0, 0, 0, 0);

      // Add createdAt filtering for startingDate
      query = query.where("createdAt").gte(startDate);
    }

    // Check if endingDate is provided and valid
    if (endingDate && isValidDate(endingDate)) {
      const endDate = new Date(endingDate);
      endDate.setHours(23, 59, 59, 999);

      // Add createdAt filtering for endingDate
      if (query.model.modelName === "User") {
        // Check if the query has not been executed yet
        query = query.where("createdAt").lte(endDate);
      }
    }
    if (query.length > 0) {
      query = await query.populate("userId").exec();
    }
    res.status(200).json({ result: query });
  } catch (error) {
    next(createError(500, error.message));
  }
};

export const getClients = async (req, res, next) => {
  try {
    const findedClients = await User.find({ role: "client" });
    res.status(200).json({
      result: findedClients,
      message: "clients fetched seccessfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const getEmployeeClients = async (req, res, next) => {
  try {
    let allClients = await User.find({ role: "client" });
    const employeeLeads = await Lead.find({
      allocatedTo: { $in: req.user?._id },
      isArchived: false,
    });

    // Filter clients based on the condition
    allClients = allClients.filter((client) => {
      return (
        employeeLeads.findIndex(
          (lead) => lead.clientPhone.toString() === client.phone.toString()
        ) !== -1
      );
    });

    res.status(200).json({
      result: allClients,
      message: "clients fetched successfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const getEmployees = async (req, res, next) => {
  try {
    const findedEmployees = await User.find({ role: "employee" });
    res.status(200).json({
      result: findedEmployees,
      message: "employees fetched seccessfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const createClient = async (req, res, next) => {
  try {
    const findedUser = await User.findOne({ email: req.body.email });
    if (Boolean(findedUser))
      return next(createError(400, "Email already exist"));

    const result = await User.create({ ...req.body, role: "client" });

    // Record integrity hash for the newly created client
    try {
      await recordClientIntegrity({
        clientId: result._id,
        clientData: result.toObject(),
        operation: "create",
      });
    } catch (integrityErr) {
      // Log error but don't fail the client creation
      console.error("Failed to record client integrity:", integrityErr.message);
    }

    res
      .status(200)
      .json({ result, message: "client created seccessfully", success: true });
  } catch (err) {
    next(createError(500, err.message));
  }
};
export const createEmployee = async (req, res, next) => {
  try {
    const findedUser = await User.findOne({ username: req.body.username });
    if (Boolean(findedUser))
      return next(createError(400, "Username already exist"));

    const { password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 12);

    const result = await User.create({
      ...req.body,
      password: hashedPassword,
      role: "employee",
    });
    res.status(200).json({
      result,
      message: "employee created seccessfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const updateRole = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { role } = req.body;

    const findedUser = await User.findById(userId);
    if (!findedUser) return next(createError(401, "User not exist"));

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { role },
      { new: true }
    );
    res.status(200).json({
      reuslt: updatedUser,
      message: "Role updated successfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const updateUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const findedUser = await User.findById(userId);
    if (!findedUser) return next(createError(400, "User not exist"));

    const { _id, ...body } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: body },
      { new: true }
    );
    res.status(200).json({
      result: updatedUser,
      message: "User updated successfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const updateClient = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const findedClient = await User.findById(userId);

    if (!findedClient) return next(createError(400, "Client not found"));
    if (findedClient.role !== "client")
      return next(createError(400, "User is not a client"));

    // Check if email is being changed and if it already exists
    if (req.body.email && req.body.email !== findedClient.email) {
      const existingEmail = await User.findOne({
        email: req.body.email,
        _id: { $ne: userId },
      });
      if (existingEmail) return next(createError(400, "Email already exists"));
    }

    const { _id, role, password, ...body } = req.body;
    const updatedClient = await User.findByIdAndUpdate(
      userId,
      { $set: { ...body, role: "client" } },
      { new: true }
    );

    // Record integrity hash for the updated client
    try {
      await recordClientIntegrity({
        clientId: updatedClient._id,
        clientData: updatedClient.toObject(),
        operation: "update",
      });
    } catch (integrityErr) {
      // Log error but don't fail the client update
      console.error("Failed to record client integrity:", integrityErr.message);
    }

    res.status(200).json({
      result: updatedClient,
      message: "Client updated successfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const deleteUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const findedUser = await User.findById(userId);
    if (!findedUser) return next(createError(400, "User not exist"));

    const deletedUser = await User.findByIdAndDelete(userId);
    res.status(200).json({
      result: deletedUser,
      message: "User deleted successfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

export const deleteWholeCollection = async (req, res, next) => {
  try {
    const result = await User.deleteMany();
    res.status(200).json({
      result,
      message: "User collection deleted successfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

// Get the integrity hash history for a client.
export const getClientHashes = async (req, res, next) => {
  try {
    const { userId } = req.params;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(createError(400, "Invalid client ID format"));
    }

    // Check if client exists
    const client = await User.findById(userId);
    if (!client) {
      return next(createError(404, "Client not found"));
    }

    // Verify the user is a client
    if (client.role !== "client") {
      return next(createError(400, "User is not a client"));
    }

    // Get hash history
    const hashes = await getClientHashHistory(userId);

    res.status(200).json({
      clientId: userId,
      hashes: hashes.map((h) => ({
        hash: h.hash,
        createdAt: h.createdAt,
        sequence: h.sequence,
        operation: h.operation,
      })),
      message: "Client hash history retrieved successfully",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};

// Verify if a specific hash exists in a client's integrity history.
export const verifyClientIntegrity = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { hash } = req.query;

    // Validate ObjectId format
    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return next(createError(400, "Invalid client ID format"));
    }

    // Validate hash parameter
    if (!hash) {
      return next(createError(400, "Hash parameter is required"));
    }

    // Check if client exists
    const client = await User.findById(userId);
    if (!client) {
      return next(createError(404, "Client not found"));
    }

    // Verify the hash
    const record = await verifyClientHash(userId, hash);

    res.status(200).json({
      clientId: userId,
      hash,
      verified: !!record,
      record: record || null,
      message: record
        ? "Hash verified successfully"
        : "Hash not found in client history",
      success: true,
    });
  } catch (err) {
    next(createError(500, err.message));
  }
};
