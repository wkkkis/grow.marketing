import { Schema, model } from "mongoose";
import validator from "validator";

import { generateUniqueIdentifier } from "../utils/utils.js";

// User Schema
// Represents all users in the system including clients, employees, managers, and super admins

const userSchema = Schema(
  {
    password: {
      type: String,
      required: false,
      minlength: [8, "Password must be at least 8 characters"],
    },
    firstName: {
      type: String,
      required: false,
      trim: true,
      minlength: [2, "First name must be at least 2 characters"],
      maxlength: [50, "First name cannot exceed 50 characters"],
    },
    lastName: {
      type: String,
      required: false,
      trim: true,
      minlength: [2, "Last name must be at least 2 characters"],
      maxlength: [50, "Last name cannot exceed 50 characters"],
    },
    username: {
      type: String,
      required: [true, "Username is required"],
      trim: true,
      lowercase: true,
      minlength: [3, "Username must be at least 3 characters"],
      maxlength: [30, "Username cannot exceed 30 characters"],
      match: [
        /^[a-zA-Z0-9_]+$/,
        "Username can only contain letters, numbers, and underscores",
      ],
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
      trim: true,
      minlength: [10, "Phone number must be at least 10 digits"],
      maxlength: [20, "Phone number cannot exceed 20 digits"],
    },
    city: {
      type: String,
      required: false,
      trim: true,
      default: "",
      maxlength: [100, "City name cannot exceed 100 characters"],
    },
    CNIC: {
      type: String,
      required: false,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      required: false,
      trim: true,
      lowercase: true,
      default: "",
      validate: {
        validator: function (v) {
          // Allow empty string or valid email
          return v === "" || validator.isEmail(v);
        },
        message: "Please enter a valid email address",
      },
    },
    role: {
      type: String,
      required: true,
      default: "client",
      enum: {
        values: ["client", "employee", "manager", "super_admin"],
        message: "Role must be client, employee, manager, or super_admin",
      },
    },
    uid: {
      type: String,
      unique: true,
      sparse: true, // Allows multiple null values
    },
    // Audit fields
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLoginAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true, // Automatically adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============ INDEXES ============

// Index for efficient email lookups (unique emails for non-empty values)
userSchema.index(
  { email: 1 },
  {
    unique: true,
    sparse: true,
    partialFilterExpression: { email: { $ne: "" } },
  }
);

// Index for username lookups (must be unique)
userSchema.index({ username: 1 }, { unique: true });

// Index for phone lookups (must be unique)
userSchema.index({ phone: 1 }, { unique: true });

// Index for role-based queries (frequently used for filtering clients/employees)
userSchema.index({ role: 1 });

// Compound index for role + createdAt (useful for sorted client listings)
userSchema.index({ role: 1, createdAt: -1 });

// Index for uid lookups
userSchema.index({ uid: 1 }, { unique: true, sparse: true });

// Index for active users
userSchema.index({ isActive: 1 });

// ============ VIRTUALS ============

// Full name virtual
userSchema.virtual("fullName").get(function () {
  if (this.firstName && this.lastName) {
    return `${this.firstName} ${this.lastName}`;
  }
  return this.firstName || this.lastName || this.username;
});

// ============ MIDDLEWARE (HOOKS) ============

/**
 * Pre-save hook: Generate unique identifier and audit logging
 */
userSchema.pre("save", async function (next) {
  // Generate unique readable identifier if not present
  if (!this.uid) {
    let isUnique = false;
    let generatedIdentifier;

    while (!isUnique) {
      generatedIdentifier = generateUniqueIdentifier();
      const existingDocument = await this.constructor.findOne({
        uid: generatedIdentifier,
      });

      if (!existingDocument) {
        isUnique = true;
      }
    }

    this.uid = generatedIdentifier;
  }

  // Audit logging for new documents
  if (this.isNew) {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        event: "USER_CREATED",
        model: "User",
        userId: this._id?.toString(),
        role: this.role,
        username: this.username,
      })
    );
  }

  next();
});

// Post-save hook: Log successful save operations
userSchema.post("save", function (doc) {
  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      event: "USER_SAVED",
      model: "User",
      userId: doc._id?.toString(),
      role: doc.role,
      isNew: doc.wasNew || false,
    })
  );
});

// Pre-findOneAndUpdate hook: Audit logging for updates
userSchema.pre("findOneAndUpdate", function (next) {
  const update = this.getUpdate();
  const filter = this.getFilter();

  console.log(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      event: "USER_UPDATE_INITIATED",
      model: "User",
      filter: JSON.stringify(filter),
      updatedFields: Object.keys(update.$set || update),
    })
  );

  next();
});

// Post-findOneAndUpdate hook: Log successful updates
userSchema.post("findOneAndUpdate", function (doc) {
  if (doc) {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        event: "USER_UPDATED",
        model: "User",
        userId: doc._id?.toString(),
        role: doc.role,
        username: doc.username,
      })
    );
  }
});

// Pre-findOneAndDelete hook: Audit logging for deletions
userSchema.pre("findOneAndDelete", async function (next) {
  const doc = await this.model.findOne(this.getFilter());
  if (doc) {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        event: "USER_DELETE_INITIATED",
        model: "User",
        userId: doc._id?.toString(),
        role: doc.role,
        username: doc.username,
      })
    );
  }
  next();
});

// Post-findOneAndDelete hook: Log successful deletions
userSchema.post("findOneAndDelete", function (doc) {
  if (doc) {
    console.log(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        event: "USER_DELETED",
        model: "User",
        userId: doc._id?.toString(),
        role: doc.role,
        username: doc.username,
      })
    );
  }
});

// ============ STATIC METHODS ============

// Find all clients with pagination
userSchema.statics.findClients = function (options = {}) {
  const { page = 1, limit = 50, sort = { createdAt: -1 } } = options;
  const skip = (page - 1) * limit;

  return this.find({ role: "client" })
    .select("-password")
    .sort(sort)
    .skip(skip)
    .limit(limit);
};

// Find client by email
userSchema.statics.findClientByEmail = function (email) {
  return this.findOne({ email: email.toLowerCase(), role: "client" }).select(
    "-password"
  );
};

// ============ INSTANCE METHODS ============

// Check if user is a client
userSchema.methods.isClient = function () {
  return this.role === "client";
};

// Get public profile (without sensitive data)
userSchema.methods.toPublicProfile = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

const userModel = model("User", userSchema);
export default userModel;
