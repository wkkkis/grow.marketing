import crypto from "crypto";
import ClientIntegrity from "../models/clientIntegrity.js";

const CLIENT_HASH_FIELDS = [
  "firstName",
  "lastName",
  "username",
  "phone",
  "city",
  "CNIC",
  "email",
  "role",
];

export const normalizeClientData = (clientData) => {
  const normalized = {};

  // Extract and sort relevant fields
  CLIENT_HASH_FIELDS.forEach((field) => {
    if (clientData[field] !== undefined) {
      normalized[field] = clientData[field];
    }
  });

  // Sort keys alphabetically for deterministic output
  const sortedKeys = Object.keys(normalized).sort();
  const sortedObj = {};
  sortedKeys.forEach((key) => {
    sortedObj[key] = normalized[key];
  });

  return JSON.stringify(sortedObj);
};

export const computeClientHash = (clientData) => {
  const normalizedData = normalizeClientData(clientData);
  return crypto.createHash("sha256").update(normalizedData).digest("hex");
};

export const getNextSequence = async (clientId) => {
  const lastEntry = await ClientIntegrity.findOne({ clientId })
    .sort({ sequence: -1 })
    .select("sequence")
    .lean();

  return lastEntry ? lastEntry.sequence + 1 : 1;
};

export const recordClientIntegrity = async ({
  clientId,
  clientData,
  operation = "create",
}) => {
  const hash = computeClientHash(clientData);
  const sequence = await getNextSequence(clientId);

  const integrityRecord = await ClientIntegrity.create({
    clientId,
    hash,
    sequence,
    operation,
  });

  return integrityRecord;
};

export const getClientHashHistory = async (clientId) => {
  return ClientIntegrity.find({ clientId })
    .sort({ sequence: 1 })
    .select("hash sequence operation createdAt")
    .lean();
};

export const verifyClientHash = async (clientId, hash) => {
  return ClientIntegrity.findOne({ clientId, hash })
    .select("hash sequence operation createdAt")
    .lean();
};
