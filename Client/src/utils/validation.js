/**
 * Validation utility functions for form validation
 */

// Validation rules for different field types
export const validationRules = {
  firstName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    patternMessage: "First name can only contain letters",
  },
  lastName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    patternMessage: "Last name can only contain letters",
  },
  username: {
    required: true,
    minLength: 3,
    maxLength: 20,
    pattern: /^[a-zA-Z0-9_]+$/,
    patternMessage:
      "Username can only contain letters, numbers, and underscores",
  },
  password: {
    required: true,
    minLength: 8,
    maxLength: 50,
    pattern: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).+$/,
    patternMessage:
      "Password must contain at least one uppercase, one lowercase, and one number",
  },
  phone: {
    required: true,
    minLength: 10,
    maxLength: 15,
    pattern: /^[0-9+\-\s()]+$/,
    patternMessage: "Please enter a valid phone number",
  },
  email: {
    required: false,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    patternMessage: "Please enter a valid email address",
  },
  // Client-specific validation (email is required for clients)
  clientEmail: {
    required: true,
    pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    patternMessage: "Please enter a valid email address",
  },
  city: {
    required: false,
    minLength: 2,
    maxLength: 100,
    pattern: /^[a-zA-Z\s]+$/,
    patternMessage: "City can only contain letters",
  },
  CNIC: {
    required: false,
    pattern: /^[0-9-]+$/,
    patternMessage: "CNIC should only contain numbers and dashes",
  },
};

/**
 * Validate a single field
 * @param {string} fieldName - Name of the field to validate
 * @param {string} value - Value to validate
 * @param {object} customRules - Optional custom rules to override defaults
 * @returns {string} Error message or empty string if valid
 */
export const validateField = (fieldName, value, customRules = {}) => {
  const rules = { ...validationRules[fieldName], ...customRules };

  if (!rules) return "";

  const trimmedValue = value?.toString().trim() || "";

  // Check required
  if (rules.required && !trimmedValue) {
    return `${formatFieldName(fieldName)} is required`;
  }

  // Skip other validations if field is empty and not required
  if (!trimmedValue && !rules.required) {
    return "";
  }

  // Check min length
  if (rules.minLength && trimmedValue.length < rules.minLength) {
    return `${formatFieldName(fieldName)} must be at least ${
      rules.minLength
    } characters`;
  }

  // Check max length
  if (rules.maxLength && trimmedValue.length > rules.maxLength) {
    return `${formatFieldName(fieldName)} must be less than ${
      rules.maxLength
    } characters`;
  }

  // Check pattern
  if (rules.pattern && !rules.pattern.test(trimmedValue)) {
    return (
      rules.patternMessage || `${formatFieldName(fieldName)} format is invalid`
    );
  }

  return "";
};

/**
 * Validate all fields in a form
 * @param {object} formData - Object containing all form field values
 * @param {array} fields - Array of field names to validate
 * @returns {object} Object with field names as keys and error messages as values
 */
export const validateForm = (formData, fields) => {
  const errors = {};

  fields.forEach((field) => {
    const error = validateField(field, formData[field]);
    if (error) {
      errors[field] = error;
    }
  });

  return errors;
};

/**
 * Check if form has any errors
 * @param {object} errors - Object containing error messages
 * @returns {boolean} True if form has no errors
 */
export const isFormValid = (errors) => {
  return Object.keys(errors).length === 0;
};

/**
 * Format field name for display (camelCase to Title Case)
 * @param {string} fieldName - Field name in camelCase
 * @returns {string} Formatted field name
 */
const formatFieldName = (fieldName) => {
  return fieldName
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

export default {
  validateField,
  validateForm,
  isFormValid,
  validationRules,
};
