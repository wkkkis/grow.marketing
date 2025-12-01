import request from "supertest";
import express from "express";
import mongoose from "mongoose";
import { jest } from "@jest/globals";

// ============ MOCK SETUP ============

// Mock client data
const mockClient = {
  _id: "507f1f77bcf86cd799439011",
  firstName: "John",
  lastName: "Doe",
  username: "johndoe",
  email: "john@example.com",
  phone: "1234567890",
  city: "New York",
  CNIC: "12345-1234567-1",
  role: "client",
  uid: "UID123",
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

// Mock User model methods
const MockUser = {
  find: jest.fn(),
  findOne: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  findByIdAndDelete: jest.fn(),
  create: jest.fn(),
  countDocuments: jest.fn(),
};

// Mock integrity functions
const mockRecordClientIntegrity = jest.fn().mockResolvedValue({});
const mockGetClientHashHistory = jest.fn().mockResolvedValue([]);

// Mock auth middleware
const mockVerifyToken = (req, res, next) => {
  req.user = { _id: "507f1f77bcf86cd799439012", role: "manager" };
  next();
};

const mockVerifyEmployee = (req, res, next) => next();
const mockVerifyManager = (req, res, next) => next();

// Validation helper
const validateClientCreate = (data) => {
  const errors = {};
  const requiredFields = ["firstName", "lastName", "username", "phone"];

  for (const field of requiredFields) {
    if (!data[field] || data[field].toString().trim() === "") {
      errors[field] = `${
        field.charAt(0).toUpperCase() +
        field.slice(1).replace(/([A-Z])/g, " $1")
      } is required`;
    }
  }

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Email must be a valid email address";
  }

  if (data.firstName && data.firstName.length < 2) {
    errors.firstName = "First name must be at least 2 characters";
  }

  if (data.username && !/^[a-zA-Z0-9_]+$/.test(data.username)) {
    errors.username =
      "Username can only contain letters, numbers, and underscores";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

const validateClientUpdate = (data) => {
  const errors = {};

  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    errors.email = "Email must be a valid email address";
  }

  if (data.firstName && data.firstName.length < 2) {
    errors.firstName = "First name must be at least 2 characters";
  }

  if (data.username && !/^[a-zA-Z0-9_]+$/.test(data.username)) {
    errors.username =
      "Username can only contain letters, numbers, and underscores";
  }

  const validFields = [
    "firstName",
    "lastName",
    "username",
    "phone",
    "email",
    "city",
    "CNIC",
  ];
  const providedFields = Object.keys(data).filter((k) =>
    validFields.includes(k)
  );
  if (providedFields.length === 0) {
    errors._general = "At least one field must be provided for update";
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

// ============ TEST APP SETUP ============

const createTestApp = () => {
  const app = express();
  app.use(express.json());

  // GET /api/v1/clients - List all clients
  app.get(
    "/api/v1/clients",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res) => {
      try {
        const { page = 1, limit = 50 } = req.query;
        const skip = (parseInt(page) - 1) * parseInt(limit);

        const clients = MockUser.find({ role: "client" });
        const total = MockUser.countDocuments({ role: "client" });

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
        res.status(500).json({ message: err.message, success: false });
      }
    }
  );

  // GET /api/v1/clients/:id - Get single client
  app.get(
    "/api/v1/clients/:id",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res) => {
      try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
          return res
            .status(400)
            .json({ message: "Invalid client ID format", success: false });
        }

        const client = MockUser.findById(id);
        if (!client) {
          return res
            .status(404)
            .json({ message: "Client not found", success: false });
        }

        if (client.role !== "client") {
          return res
            .status(400)
            .json({
              message: "Requested user is not a client",
              success: false,
            });
        }

        res.status(200).json({
          success: true,
          message: "Client fetched successfully",
          result: client,
        });
      } catch (err) {
        res.status(500).json({ message: err.message, success: false });
      }
    }
  );

  // POST /api/v1/clients - Create client
  app.post(
    "/api/v1/clients",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res) => {
      try {
        const { isValid, errors } = validateClientCreate(req.body);
        if (!isValid) {
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors,
          });
        }

        // Check for duplicate email
        if (req.body.email) {
          const existingEmail = MockUser.findOne({
            email: req.body.email.toLowerCase(),
          });
          if (
            existingEmail &&
            existingEmail.email === req.body.email.toLowerCase()
          ) {
            return res.status(400).json({
              success: false,
              message: "Validation failed",
              errors: { email: "Email already exists" },
            });
          }
        }

        // Check for duplicate username
        const existingUsername = MockUser.findOne({
          username: req.body.username.toLowerCase(),
        });
        if (
          existingUsername &&
          existingUsername.username === req.body.username.toLowerCase()
        ) {
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: { username: "Username already exists" },
          });
        }

        // Check for duplicate phone
        const existingPhone = MockUser.findOne({ phone: req.body.phone });
        if (existingPhone && existingPhone.phone === req.body.phone) {
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors: { phone: "Phone number already exists" },
          });
        }

        const result = MockUser.create({ ...req.body, role: "client" });
        mockRecordClientIntegrity({
          clientId: result._id,
          clientData: result,
          operation: "create",
        });

        res.status(201).json({
          success: true,
          message: "Client created successfully",
          result,
        });
      } catch (err) {
        res.status(500).json({ message: err.message, success: false });
      }
    }
  );

  // PUT /api/v1/clients/:id - Update client
  app.put(
    "/api/v1/clients/:id",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res) => {
      try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
          return res
            .status(400)
            .json({ message: "Invalid client ID format", success: false });
        }

        const existingClient = MockUser.findById(id);
        if (!existingClient) {
          return res
            .status(404)
            .json({ message: "Client not found", success: false });
        }

        if (existingClient.role !== "client") {
          return res
            .status(400)
            .json({
              message: "Requested user is not a client",
              success: false,
            });
        }

        const { isValid, errors } = validateClientUpdate(req.body);
        if (!isValid) {
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors,
          });
        }

        const updatedClient = MockUser.findByIdAndUpdate(id, req.body);
        mockRecordClientIntegrity({
          clientId: id,
          clientData: updatedClient,
          operation: "update",
        });

        res.status(200).json({
          success: true,
          message: "Client updated successfully",
          result: updatedClient,
        });
      } catch (err) {
        res.status(500).json({ message: err.message, success: false });
      }
    }
  );

  // PATCH /api/v1/clients/:id - Partial update client
  app.patch(
    "/api/v1/clients/:id",
    mockVerifyToken,
    mockVerifyEmployee,
    async (req, res) => {
      try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
          return res
            .status(400)
            .json({ message: "Invalid client ID format", success: false });
        }

        const existingClient = MockUser.findById(id);
        if (!existingClient) {
          return res
            .status(404)
            .json({ message: "Client not found", success: false });
        }

        const { isValid, errors } = validateClientUpdate(req.body);
        if (!isValid) {
          return res.status(400).json({
            success: false,
            message: "Validation failed",
            errors,
          });
        }

        const updatedClient = MockUser.findByIdAndUpdate(id, req.body);

        res.status(200).json({
          success: true,
          message: "Client updated successfully",
          result: updatedClient,
        });
      } catch (err) {
        res.status(500).json({ message: err.message, success: false });
      }
    }
  );

  // DELETE /api/v1/clients/:id - Delete client
  app.delete(
    "/api/v1/clients/:id",
    mockVerifyToken,
    mockVerifyManager,
    async (req, res) => {
      try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
          return res
            .status(400)
            .json({ message: "Invalid client ID format", success: false });
        }

        const client = MockUser.findById(id);
        if (!client) {
          return res
            .status(404)
            .json({ message: "Client not found", success: false });
        }

        MockUser.findByIdAndDelete(id);

        res.status(200).json({
          success: true,
          message: "Client deleted successfully",
          result: { _id: id },
        });
      } catch (err) {
        res.status(500).json({ message: err.message, success: false });
      }
    }
  );

  // Error handler
  app.use((err, req, res, next) => {
    res.status(err.status || 500).json({
      message: err.message || "Something went wrong",
      success: false,
    });
  });

  return app;
};

// ============ TESTS ============

describe("Client API Endpoints", () => {
  let app;

  beforeAll(() => {
    app = createTestApp();
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ============ GET /api/v1/clients ============

  describe("GET /api/v1/clients", () => {
    it("should return all clients successfully", async () => {
      MockUser.find.mockReturnValue([mockClient]);
      MockUser.countDocuments.mockReturnValue(1);

      const response = await request(app).get("/api/v1/clients").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Clients fetched successfully");
      expect(response.body.pagination).toBeDefined();
    });

    it("should return empty array when no clients exist", async () => {
      MockUser.find.mockReturnValue([]);
      MockUser.countDocuments.mockReturnValue(0);

      const response = await request(app).get("/api/v1/clients").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.result).toEqual([]);
    });

    it("should support pagination parameters", async () => {
      MockUser.find.mockReturnValue([mockClient]);
      MockUser.countDocuments.mockReturnValue(100);

      const response = await request(app)
        .get("/api/v1/clients?page=2&limit=10")
        .expect(200);

      expect(response.body.pagination.page).toBe(2);
      expect(response.body.pagination.limit).toBe(10);
    });
  });

  // ============ GET /api/v1/clients/:id ============

  describe("GET /api/v1/clients/:id", () => {
    it("should return a single client successfully", async () => {
      MockUser.findById.mockReturnValue(mockClient);

      const response = await request(app)
        .get(`/api/v1/clients/${mockClient._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Client fetched successfully");
    });

    it("should return 404 if client not found", async () => {
      MockUser.findById.mockReturnValue(null);

      const response = await request(app)
        .get("/api/v1/clients/507f1f77bcf86cd799439099")
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Client not found");
    });

    it("should return 400 for invalid ObjectId format", async () => {
      const response = await request(app)
        .get("/api/v1/clients/invalid-id")
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid client ID format");
    });

    it("should return 400 if user is not a client", async () => {
      MockUser.findById.mockReturnValue({ ...mockClient, role: "employee" });

      const response = await request(app)
        .get(`/api/v1/clients/${mockClient._id}`)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Requested user is not a client");
    });
  });

  // ============ POST /api/v1/clients ============

  describe("POST /api/v1/clients", () => {
    const validClientData = {
      firstName: "Jane",
      lastName: "Smith",
      username: "janesmith",
      email: "jane@example.com",
      phone: "0987654321",
      city: "Los Angeles",
    };

    it("should create a new client successfully", async () => {
      MockUser.findOne.mockReturnValue(null);
      MockUser.create.mockReturnValue({
        ...validClientData,
        _id: "507f1f77bcf86cd799439013",
        role: "client",
      });

      const response = await request(app)
        .post("/api/v1/clients")
        .send(validClientData)
        .expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Client created successfully");
      expect(response.body.result.role).toBe("client");
    });

    it("should return 400 when required fields are missing", async () => {
      const response = await request(app)
        .post("/api/v1/clients")
        .send({ firstName: "John" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Validation failed");
      expect(response.body.errors).toBeDefined();
      expect(response.body.errors.lastName).toBeDefined();
      expect(response.body.errors.username).toBeDefined();
      expect(response.body.errors.phone).toBeDefined();
    });

    it("should return 400 when email format is invalid", async () => {
      const response = await request(app)
        .post("/api/v1/clients")
        .send({ ...validClientData, email: "invalid-email" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.email).toBeDefined();
    });

    it("should return 400 when username format is invalid", async () => {
      const response = await request(app)
        .post("/api/v1/clients")
        .send({ ...validClientData, username: "jane@smith" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.username).toBeDefined();
    });

    it("should return 400 when email already exists", async () => {
      MockUser.findOne.mockImplementation((query) => {
        if (query.email) return { email: validClientData.email.toLowerCase() };
        return null;
      });

      const response = await request(app)
        .post("/api/v1/clients")
        .send(validClientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.email).toBe("Email already exists");
    });

    it("should return 400 when username already exists", async () => {
      MockUser.findOne.mockImplementation((query) => {
        if (query.username)
          return { username: validClientData.username.toLowerCase() };
        return null;
      });

      const response = await request(app)
        .post("/api/v1/clients")
        .send(validClientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.username).toBe("Username already exists");
    });

    it("should return 400 when phone already exists", async () => {
      MockUser.findOne.mockImplementation((query) => {
        if (query.phone) return { phone: validClientData.phone };
        return null;
      });

      const response = await request(app)
        .post("/api/v1/clients")
        .send(validClientData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.phone).toBe("Phone number already exists");
    });

    it("should return 400 when firstName is too short", async () => {
      const response = await request(app)
        .post("/api/v1/clients")
        .send({ ...validClientData, firstName: "J" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.firstName).toBeDefined();
    });
  });

  // ============ PUT /api/v1/clients/:id ============

  describe("PUT /api/v1/clients/:id", () => {
    const updateData = {
      firstName: "John Updated",
      lastName: "Doe Updated",
    };

    it("should update a client successfully", async () => {
      MockUser.findById.mockReturnValue(mockClient);
      MockUser.findByIdAndUpdate.mockReturnValue({
        ...mockClient,
        ...updateData,
      });

      const response = await request(app)
        .put(`/api/v1/clients/${mockClient._id}`)
        .send(updateData)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Client updated successfully");
    });

    it("should return 404 if client not found", async () => {
      MockUser.findById.mockReturnValue(null);

      const response = await request(app)
        .put("/api/v1/clients/507f1f77bcf86cd799439099")
        .send(updateData)
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Client not found");
    });

    it("should return 400 for invalid ObjectId format", async () => {
      const response = await request(app)
        .put("/api/v1/clients/invalid-id")
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid client ID format");
    });

    it("should return 400 if user is not a client", async () => {
      MockUser.findById.mockReturnValue({ ...mockClient, role: "employee" });

      const response = await request(app)
        .put(`/api/v1/clients/${mockClient._id}`)
        .send(updateData)
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Requested user is not a client");
    });

    it("should return 400 when no valid fields are provided", async () => {
      MockUser.findById.mockReturnValue(mockClient);

      const response = await request(app)
        .put(`/api/v1/clients/${mockClient._id}`)
        .send({ invalidField: "value" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors._general).toBeDefined();
    });

    it("should return 400 when email format is invalid on update", async () => {
      MockUser.findById.mockReturnValue(mockClient);

      const response = await request(app)
        .put(`/api/v1/clients/${mockClient._id}`)
        .send({ email: "invalid-email" })
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.errors.email).toBeDefined();
    });
  });

  // ============ PATCH /api/v1/clients/:id ============

  describe("PATCH /api/v1/clients/:id", () => {
    it("should partially update a client successfully", async () => {
      MockUser.findById.mockReturnValue(mockClient);
      MockUser.findByIdAndUpdate.mockReturnValue({
        ...mockClient,
        firstName: "Partial Update",
      });

      const response = await request(app)
        .patch(`/api/v1/clients/${mockClient._id}`)
        .send({ firstName: "Partial Update" })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Client updated successfully");
    });

    it("should return 404 if client not found", async () => {
      MockUser.findById.mockReturnValue(null);

      const response = await request(app)
        .patch("/api/v1/clients/507f1f77bcf86cd799439099")
        .send({ firstName: "Test" })
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Client not found");
    });
  });

  // ============ DELETE /api/v1/clients/:id ============

  describe("DELETE /api/v1/clients/:id", () => {
    it("should delete a client successfully", async () => {
      MockUser.findById.mockReturnValue(mockClient);
      MockUser.findByIdAndDelete.mockReturnValue(mockClient);

      const response = await request(app)
        .delete(`/api/v1/clients/${mockClient._id}`)
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Client deleted successfully");
    });

    it("should return 404 if client not found", async () => {
      MockUser.findById.mockReturnValue(null);

      const response = await request(app)
        .delete("/api/v1/clients/507f1f77bcf86cd799439099")
        .expect(404);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Client not found");
    });

    it("should return 400 for invalid ObjectId format", async () => {
      const response = await request(app)
        .delete("/api/v1/clients/invalid-id")
        .expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("Invalid client ID format");
    });
  });
});

// ============ VALIDATION TESTS ============

describe("Client Validation", () => {
  describe("validateClientCreate", () => {
    it("should pass for valid client data", () => {
      const validData = {
        firstName: "John",
        lastName: "Doe",
        username: "johndoe",
        phone: "1234567890",
        email: "john@example.com",
      };

      const { isValid, errors } = validateClientCreate(validData);
      expect(isValid).toBe(true);
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it("should fail when required fields are missing", () => {
      const invalidData = { email: "john@example.com" };

      const { isValid, errors } = validateClientCreate(invalidData);
      expect(isValid).toBe(false);
      expect(errors.firstName).toBeDefined();
      expect(errors.lastName).toBeDefined();
      expect(errors.username).toBeDefined();
      expect(errors.phone).toBeDefined();
    });

    it("should fail for invalid email format", () => {
      const invalidData = {
        firstName: "John",
        lastName: "Doe",
        username: "johndoe",
        phone: "1234567890",
        email: "invalid-email",
      };

      const { isValid, errors } = validateClientCreate(invalidData);
      expect(isValid).toBe(false);
      expect(errors.email).toBeDefined();
    });

    it("should fail for invalid username format", () => {
      const invalidData = {
        firstName: "John",
        lastName: "Doe",
        username: "john@doe",
        phone: "1234567890",
      };

      const { isValid, errors } = validateClientCreate(invalidData);
      expect(isValid).toBe(false);
      expect(errors.username).toBeDefined();
    });
  });

  describe("validateClientUpdate", () => {
    it("should pass for valid update data", () => {
      const validData = { firstName: "Updated Name" };

      const { isValid, errors } = validateClientUpdate(validData);
      expect(isValid).toBe(true);
      expect(Object.keys(errors)).toHaveLength(0);
    });

    it("should fail when no valid fields provided", () => {
      const invalidData = { invalidField: "value" };

      const { isValid, errors } = validateClientUpdate(invalidData);
      expect(isValid).toBe(false);
      expect(errors._general).toBeDefined();
    });

    it("should fail for invalid email in update", () => {
      const invalidData = { email: "invalid" };

      const { isValid, errors } = validateClientUpdate(invalidData);
      expect(isValid).toBe(false);
      expect(errors.email).toBeDefined();
    });
  });
});

// ============ REGEX VALIDATION TESTS ============

describe("Field Format Validation", () => {
  it("should validate email format correctly", () => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    expect(emailRegex.test("valid@example.com")).toBe(true);
    expect(emailRegex.test("valid.name@example.co.uk")).toBe(true);
    expect(emailRegex.test("invalid-email")).toBe(false);
    expect(emailRegex.test("invalid@")).toBe(false);
    expect(emailRegex.test("@example.com")).toBe(false);
  });

  it("should validate phone number format correctly", () => {
    const phoneRegex = /^[0-9+\-\s()]+$/;

    expect(phoneRegex.test("1234567890")).toBe(true);
    expect(phoneRegex.test("+1-234-567-8900")).toBe(true);
    expect(phoneRegex.test("(123) 456-7890")).toBe(true);
    expect(phoneRegex.test("abc")).toBe(false);
    expect(phoneRegex.test("123abc")).toBe(false);
  });

  it("should validate username format correctly", () => {
    const usernameRegex = /^[a-zA-Z0-9_]+$/;

    expect(usernameRegex.test("john_doe123")).toBe(true);
    expect(usernameRegex.test("JohnDoe")).toBe(true);
    expect(usernameRegex.test("user_123")).toBe(true);
    expect(usernameRegex.test("john@doe")).toBe(false);
    expect(usernameRegex.test("john doe")).toBe(false);
    expect(usernameRegex.test("john.doe")).toBe(false);
  });

  it("should validate name format correctly", () => {
    const nameRegex = /^[a-zA-Z\s'-]+$/;

    expect(nameRegex.test("John")).toBe(true);
    expect(nameRegex.test("Mary Jane")).toBe(true);
    expect(nameRegex.test("O'Brien")).toBe(true);
    expect(nameRegex.test("Jean-Pierre")).toBe(true);
    expect(nameRegex.test("John123")).toBe(false);
    expect(nameRegex.test("John@Doe")).toBe(false);
  });
});
