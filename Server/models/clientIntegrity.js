import { Schema, model } from "mongoose";

// Stores the integrity hash history for client records.
// Each hash represents a snapshot of the client data at a specific point in time,
// simulating an "on-chain write" for audit/integrity purposes.
const clientIntegritySchema = Schema(
  {
    // Reference to the client (User with role="client")
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // SHA-256 hash of the normalized client payload
    hash: {
      type: String,
      required: true,
    },
    // Sequential version number for this client's hash history
    sequence: {
      type: Number,
      required: true,
      min: 1,
    },
    // Type of operation that triggered this hash
    operation: {
      type: String,
      enum: ["create", "update"],
      default: "create",
    },
  },
  { timestamps: true }
);

// Compound index for efficient queries on clientId + sequence
clientIntegritySchema.index({ clientId: 1, sequence: 1 }, { unique: true });

// Index for efficient lookups by hash
clientIntegritySchema.index({ hash: 1 });

const ClientIntegrity = model("ClientIntegrity", clientIntegritySchema);
export default ClientIntegrity;
