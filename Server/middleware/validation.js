import validator from "validator";
import { createError } from "../utils/error.js";

const clientValidationRules = {
  firstName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s'-]+$/,
    message: "First name must be 2-50 characters and contain only letters",
  },
  lastName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s'-]+$/,
    message: "Last name must be 2-50 characters and contain only letters",
  },
  username: {
    required: true,
    minLength: 3,
    maxLength: 30,
    pattern: /^[a-zA-Z0-9_]+$/,
    message:
      "Username must be 3-30 characters and contain only letters, numbers, and underscores",
  },
  phone: {
    required: true,
    minLength: 10,
    maxLength: 20,
    pattern: /^[0-9+\-\s()]+$/,
    message: "Phone must be a valid phone number (10-20 digits)",
  },
  email: {
    required: false,
    isEmail: true,
    message: "Email must be a valid email address",
  },
  city: {
    required: false,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-Z\s'-]+$/,
    message: "City must be 2-100 characters and contain only letters",
  },
  CNIC: {
    required: false,
    pattern: /^[0-9-]+$/,
    message: "CNIC should only contain numbers and dashes",
  },
};

/**
 * Format field name for display (camelCase to Title Case)
 */
const formatFieldName = (fieldName) => {
  return fieldName
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

/**
 * Validate a single field against its rules
 * @param {string} fieldName - Name of the field
 * @param {any} value - Value to validate
 * @param {object} rules - Validation rules for the field
 * @param {boolean} isUpdate - Whether this is an update operation (relaxes required check)
 * @returns {string|null} - Error message or null if valid
 */
const validateField = (fieldName, value, rules, isUpdate = false) => {
  const trimmedValue = value?.toString().trim() || "";
  const displayName = formatFieldName(fieldName);

  // Check required (skip for updates if field is not provided)
  if (rules.required && !isUpdate && !trimmedValue) {
    return `${displayName} is required`;
  }

  // Skip other validations if field is empty
  if (!trimmedValue) {
    return null;
  }

  // Check min length
  if (rules.minLength && trimmedValue.length < rules.minLength) {
    return `${displayName} must be at least ${rules.minLength} characters`;
  }

  // Check max length
  if (rules.maxLength && trimmedValue.length > rules.maxLength) {
    return `${displayName} must be less than ${rules.maxLength} characters`;
  }

  // Check pattern
  if (rules.pattern && !rules.pattern.test(trimmedValue)) {
    return rules.message || `${displayName} format is invalid`;
  }

  // Check email format
  if (rules.isEmail && !validator.isEmail(trimmedValue)) {
    return rules.message || `${displayName} must be a valid email`;
  }

  return null;
};

/**
 * Validate client data for creation
 * @param {object} data - Client data to validate
 * @returns {object} - { isValid: boolean, errors: object }
 */
export const validateClientCreate = (data) => {
  const errors = {};
  const requiredFields = ["firstName", "lastName", "username", "phone"];

  // Validate all fields
  for (const [fieldName, rules] of Object.entries(clientValidationRules)) {
    if (data[fieldName] !== undefined || requiredFields.includes(fieldName)) {
      const error = validateField(fieldName, data[fieldName], rules, false);
      if (error) {
        errors[fieldName] = error;
      }
    }
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate client data for update
 * @param {object} data - Client data to validate
 * @returns {object} - { isValid: boolean, errors: object }
 */
export const validateClientUpdate = (data) => {
  const errors = {};

  // Only validate fields that are provided
  for (const [fieldName, rules] of Object.entries(clientValidationRules)) {
    if (data[fieldName] !== undefined) {
      const error = validateField(fieldName, data[fieldName], rules, true);
      if (error) {
        errors[fieldName] = error;
      }
    }
  }

  // Check if at least one valid field is provided
  const validFields = Object.keys(clientValidationRules);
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

/**
 * Express middleware for validating client creation
 */
export const validateClientCreateMiddleware = (req, res, next) => {
  const { isValid, errors } = validateClientCreate(req.body);

  if (!isValid) {
    return next(
      createError(400, JSON.stringify({ message: "Validation failed", errors }))
    );
  }

  next();
};

/**
 * Express middleware for validating client update
 */
export const validateClientUpdateMiddleware = (req, res, next) => {
  const { isValid, errors } = validateClientUpdate(req.body);

  if (!isValid) {
    return next(
      createError(400, JSON.stringify({ message: "Validation failed", errors }))
    );
  }

  next();
};

/**
 * Validation error response helper
 */
export const sendValidationError = (res, errors) => {
  return res.status(400).json({
    success: false,
    message: "Validation failed",
    errors,
  });
};

export default {
  validateClientCreate,
  validateClientUpdate,
  validateClientCreateMiddleware,
  validateClientUpdateMiddleware,
  sendValidationError,
};

