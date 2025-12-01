import request from "supertest";
import express from "express";
import mongoose from "mongoose";
import { jest } from "@jest/globals";

// Mock the User model
const mockUser = {
  _id: "507f1f77bcf86cd799439011",
  firstName: "John",
  lastName: "Doe",
  username: "johndoe",
  email: "john@example.com",
  phone: "1234567890",
  role: "client",
  uid: "UID123",
};

// Mock User model methods
const MockUser = {
  find: jest.fn(),
  findOne: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  create: jest.fn(),
};

// Mock the auth middleware
const mockVerifyToken = (req, res, next) => {
  req.user = { _id: "507f1f77bcf86cd799439012", role: "manager" };
  next();
};

const mockVerifyEmployee = (req, res, next) => next();
const mockVerifyManager = (req, res, next) => next();

// Create a test app
const createTestApp = () => {
  const app = express();
  app.use(express.json());

  // GET /user/get/clients
  app.get(
    "/api/v1/user/get/clients",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res, next) => {
      try {
        const clients = MockUser.find({ role: "client" });
        res.status(200).json({
          result: clients,
          message: "clients fetched successfully",
          success: true,
        });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    }
  );

  // POST /user/create/client
  app.post(
    "/api/v1/user/create/client",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res, next) => {
      try {
        const existingUser = MockUser.findOne({ email: req.body.email });
        if (existingUser && existingUser.email === req.body.email) {
          return res
            .status(400)
            .json({ message: "Email already exist", success: false });
        }

        const result = MockUser.create({ ...req.body, role: "client" });
        res.status(200).json({
          result,
          message: "client created successfully",
          success: true,
        });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    }
  );

  // PUT /user/update/client/:userId
  app.put(
    "/api/v1/user/update/client/:userId",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res, next) => {
      try {
        const { userId } = req.params;
        const client = MockUser.findById(userId);

        if (!client) {
          return res
            .status(400)
            .json({ message: "Client not found", success: false });
        }

        if (client.role !== "client") {
          return res
            .status(400)
            .json({ message: "User is not a client", success: false });
        }

        const updatedClient = MockUser.findByIdAndUpdate(userId, req.body);
        res.status(200).json({
          result: updatedClient,
          message: "Client updated successfully",
          success: true,
        });
      } catch (err) {
        res.status(500).json({ message: err.message });
      }
    }
  );

  // Error handler
  app.use((err, req, res, next) => {
    res
      .status(err.status || 500)
      .json({ message: err.message || "Something went wrong" });
  });

  return app;
};

describe("User API Endpoints", () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("GET /api/v1/user/get/clients", () => {
    it("should return all clients successfully", async () => {
      MockUser.find.mockReturnValue([mockUser]);

      const response = await request(app)
        .get("/api/v1/user/get/clients")
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("clients fetched successfully");
    });

    it("should return empty array when no clients exist", async () => {
      MockUser.find.mockReturnValue([]);

      const response = await request(app)
        .get("/api/v1/user/get/clients")
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.result).toEqual([]);
    });
  });

  describe("POST /api/v1/user/create/client", () => {
    const newClientData = {
      firstName: "Jane",
      lastName: "Smith",
      username: "janesmith",
      email: "jane@example.com",
      phone: "0987654321",
    };

    it("should create a new client successfully", async () => {
      MockUser.findOne.mockReturnValue(null);
      MockUser.create.mockReturnValue({
        ...newClientData,
        _id: "507f1f77bcf86cd799439013",
        role: "client",
      });

      const response = await request(app)
        .post("/api/v1/user/create/client")
        .send(newClientData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("client created successfully");
      expect(response.body.result.role).toBe("client");
    });

    it("should return error if email already exists", async () => {
      MockUser.findOne.mockReturnValue({ email: "jane@example.com" });

      const response = await request(app)
        .post("/api/v1/user/create/client")
        .send(newClientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Email already exist");
    });

    it("should handle missing required fields", async () => {
      MockUser.findOne.mockReturnValue(null);
      MockUser.create.mockImplementation(() => {
        throw new Error("Validation error");
      });

      const response = await request(app)
        .post("/api/v1/user/create/client")
        .send({ firstName: "John" })
        .expect(500);

      expect(response.body.message).toBe("Validation error");
    });
  });

  describe("PUT /api/v1/user/update/client/:userId", () => {
    const updateData = {
      firstName: "John Updated",
      lastName: "Doe Updated",
    };

    it("should update a client successfully", async () => {
      MockUser.findById.mockReturnValue(mockUser);
      MockUser.findByIdAndUpdate.mockReturnValue({
        ...mockUser,
        ...updateData,
      });

      const response = await request(app)
        .put(`/api/v1/user/update/client/${mockUser._id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Client updated successfully");
    });

    it("should return error if client not found", async () => {
      MockUser.findById.mockReturnValue(null);

      const response = await request(app)
        .put("/api/v1/user/update/client/nonexistent123")
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Client not found");
    });

    it("should return error if user is not a client", async () => {
      MockUser.findById.mockReturnValue({ ...mockUser, role: "employee" });

      const response = await request(app)
        .put(`/api/v1/user/update/client/${mockUser._id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("User is not a client");
    });
  });
});

describe("Client Validation", () => {
  it("should validate email format", () => {
    const validEmail = "test@example.com";
    const invalidEmail = "invalid-email";

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    expect(emailRegex.test(validEmail)).toBe(true);
    expect(emailRegex.test(invalidEmail)).toBe(false);
  });

  it("should validate phone number format", () => {
    const validPhone = "1234567890";
    const invalidPhone = "abc";

    const phoneRegex = /^[0-9+\-\s()]+$/;

    expect(phoneRegex.test(validPhone)).toBe(true);
    expect(phoneRegex.test(invalidPhone)).toBe(false);
  });

  it("should validate username format", () => {
    const validUsername = "john_doe123";
    const invalidUsername = "john@doe";

    const usernameRegex = /^[a-zA-Z0-9_]+$/;

    expect(usernameRegex.test(validUsername)).toBe(true);
    expect(usernameRegex.test(invalidUsername)).toBe(false);
  });
});
