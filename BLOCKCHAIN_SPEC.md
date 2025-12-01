# Blockchain Integrity Layer Specification

## Overview

This document describes the mock blockchain integrity layer implemented for GrowMarketing CRM. The system provides cryptographic audit trails for client records by computing and storing SHA-256 hashes whenever client data is created or updated.

## Architecture

### Components

1. **Backend (Node.js/Express)**

   - `ClientIntegrity` Mongoose model for hash storage
   - Hash computation utility using Node's `crypto` module
   - REST endpoints for hash history retrieval

2. **Frontend (React)**

   - `IntegrityHistory` modal component
   - Integration with client management UI

3. **Storage (MongoDB)**
   - Dedicated `clientintegrity` collection
   - Indexed by `clientId` and `sequence` for efficient queries

## How It Works

### Hash Computation

When a client record is created or updated:

1. **Field Selection**: Only relevant client fields are included:

   - `firstName`, `lastName`, `username`, `phone`
   - `city`, `CNIC`, `email`, `role`

2. **Normalization**: Fields are sorted alphabetically by key and converted to JSON

3. **Hashing**: SHA-256 hash is computed from the normalized JSON string

4. **Storage**: Hash is stored with:
   - Reference to client (`clientId`)
   - Timestamp (`createdAt`)
   - Sequential version number (`sequence`)
   - Operation type (`create` or `update`)

### Example Hash Computation

```javascript
// Input client data
const clientData = {
  firstName: "John",
  lastName: "Doe",
  username: "johndoe",
  phone: "+1234567890",
  email: "john@example.com",
  role: "client",
};

// Normalized (sorted keys, JSON stringified)
const normalized = JSON.stringify({
  email: "john@example.com",
  firstName: "John",
  lastName: "Doe",
  phone: "+1234567890",
  role: "client",
  username: "johndoe",
});

// SHA-256 hash
const hash = crypto.createHash("sha256").update(normalized).digest("hex");
// Result: "a1b2c3d4e5f6..."
```

## API Endpoints

### Get Client Hash History

```http
GET /api/v1/user/:userId/hashes
Authorization: Bearer <token>
```

**Response:**

```json
{
  "clientId": "507f1f77bcf86cd799439011",
  "hashes": [
    {
      "hash": "a1b2c3d4e5f6789...",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "sequence": 1,
      "operation": "create"
    },
    {
      "hash": "f6e5d4c3b2a1987...",
      "createdAt": "2024-01-16T14:20:00.000Z",
      "sequence": 2,
      "operation": "update"
    }
  ],
  "message": "Client hash history retrieved successfully",
  "success": true
}
```

### Verify Client Hash

```http
GET /api/v1/user/:userId/hashes/verify?hash=<hash>
Authorization: Bearer <token>
```

**Response:**

```json
{
  "clientId": "507f1f77bcf86cd799439011",
  "hash": "a1b2c3d4e5f6789...",
  "verified": true,
  "record": {
    "hash": "a1b2c3d4e5f6789...",
    "sequence": 1,
    "operation": "create",
    "createdAt": "2024-01-15T10:30:00.000Z"
  },
  "message": "Hash verified successfully",
  "success": true
}
```

## React UI Integration

### Viewing Hash History

1. Navigate to **Clients** page
2. Find the client in the table
3. Click the **shield icon** (🛡️) in the Actions column
4. View the complete hash history in the modal

### Modal Features

- **Loading state**: Shows spinner while fetching data
- **Error handling**: Displays error message with retry option
- **Empty state**: Informative message when no hashes exist
- **Hash list**: Shows all hashes with timestamps and sequence numbers
- **Copy to clipboard**: Click any hash to copy the full value

## Testing the Feature

### End-to-End Test

1. **Start the server:**

   ```bash
   cd Server && npm start
   ```

2. **Start the client:**

   ```bash
   cd Client && npm run dev
   ```

3. **Create a new client:**

   - Log in as an employee or manager
   - Navigate to Clients
   - Click "Add New Client"
   - Fill in the form and submit

4. **Verify hash creation:**

   - Find the newly created client
   - Click the shield icon
   - Confirm a hash entry with `sequence: 1` and `operation: create`

5. **Update the client:**

   - Click edit on the same client
   - Modify any field and save

6. **Verify update hash:**
   - Open integrity history again
   - Confirm a second hash entry with `sequence: 2` and `operation: update`

### API Testing with cURL

```bash
# Get hash history (replace TOKEN and USER_ID)
curl -H "authtoken: YOUR_TOKEN" \
  http://localhost:4000/api/v1/user/USER_ID/hashes

# Verify a specific hash
curl -H "authtoken: YOUR_TOKEN" \
  "http://localhost:4000/api/v1/user/USER_ID/hashes/verify?hash=YOUR_HASH"
```

---

# Solidity Contract Specification (Pseudo-code)

This section describes how the integrity layer would look on a real blockchain (e.g., Ethereum).

## Contract: ClientIntegrityRegistry

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title ClientIntegrityRegistry
 * @dev Stores integrity hashes for client records on-chain
 */
contract ClientIntegrityRegistry {

    // ============ Structs ============

    struct HashEntry {
        bytes32 hash;           // SHA-256 hash (stored as bytes32)
        uint256 timestamp;      // Block timestamp when recorded
        uint256 sequence;       // Sequential version number
        string operation;       // "create" or "update"
    }

    // ============ State Variables ============

    // Mapping from clientId (external identifier) to array of hash entries
    mapping(string => HashEntry[]) private clientHashes;

    // Mapping from clientId to latest sequence number
    mapping(string => uint256) private latestSequence;

    // Admin address (backend signer)
    address public admin;

    // ============ Events ============

    event HashAdded(
        string indexed clientId,
        bytes32 hash,
        uint256 sequence,
        string operation,
        uint256 timestamp
    );

    event AdminChanged(address indexed oldAdmin, address indexed newAdmin);

    // ============ Modifiers ============

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can call this function");
        _;
    }

    // ============ Constructor ============

    constructor() {
        admin = msg.sender;
    }

    // ============ Admin Functions ============

    /**
     * @dev Transfer admin role to a new address
     * @param newAdmin Address of the new admin
     */
    function setAdmin(address newAdmin) external onlyAdmin {
        require(newAdmin != address(0), "Invalid admin address");
        emit AdminChanged(admin, newAdmin);
        admin = newAdmin;
    }

    // ============ Write Functions ============

    /**
     * @dev Add a new integrity hash for a client
     * @param clientId External client identifier (MongoDB ObjectId as string)
     * @param hash SHA-256 hash of the client data
     * @param operation Type of operation ("create" or "update")
     */
    function addClientHash(
        string calldata clientId,
        bytes32 hash,
        string calldata operation
    ) external onlyAdmin {
        require(bytes(clientId).length > 0, "Client ID required");
        require(hash != bytes32(0), "Hash required");

        // Increment sequence
        latestSequence[clientId]++;
        uint256 newSequence = latestSequence[clientId];

        // Create and store hash entry
        HashEntry memory entry = HashEntry({
            hash: hash,
            timestamp: block.timestamp,
            sequence: newSequence,
            operation: operation
        });

        clientHashes[clientId].push(entry);

        emit HashAdded(clientId, hash, newSequence, operation, block.timestamp);
    }

    // ============ Read Functions (Public) ============

    /**
     * @dev Get all hashes for a client
     * @param clientId External client identifier
     * @return Array of hash entries
     */
    function getClientHashes(string calldata clientId)
        external
        view
        returns (HashEntry[] memory)
    {
        return clientHashes[clientId];
    }

    /**
     * @dev Get the number of hashes for a client
     * @param clientId External client identifier
     * @return Number of hash entries
     */
    function getHashCount(string calldata clientId)
        external
        view
        returns (uint256)
    {
        return clientHashes[clientId].length;
    }

    /**
     * @dev Get a specific hash entry by sequence number
     * @param clientId External client identifier
     * @param sequence Sequence number (1-indexed)
     * @return The hash entry
     */
    function getHashBySequence(string calldata clientId, uint256 sequence)
        external
        view
        returns (HashEntry memory)
    {
        require(sequence > 0 && sequence <= latestSequence[clientId], "Invalid sequence");
        return clientHashes[clientId][sequence - 1];
    }

    /**
     * @dev Verify if a hash exists for a client
     * @param clientId External client identifier
     * @param hash Hash to verify
     * @return exists Whether the hash exists
     * @return sequence The sequence number if found (0 if not found)
     */
    function verifyClientHash(string calldata clientId, bytes32 hash)
        external
        view
        returns (bool exists, uint256 sequence)
    {
        HashEntry[] storage entries = clientHashes[clientId];
        for (uint256 i = 0; i < entries.length; i++) {
            if (entries[i].hash == hash) {
                return (true, entries[i].sequence);
            }
        }
        return (false, 0);
    }

    /**
     * @dev Get the latest sequence number for a client
     * @param clientId External client identifier
     * @return Latest sequence number
     */
    function getLatestSequence(string calldata clientId)
        external
        view
        returns (uint256)
    {
        return latestSequence[clientId];
    }
}
```

## Smart Contract Features

### Access Control

- **Admin-only writes**: Only the designated backend signer (admin) can add hashes
- **Public reads**: Anyone can query and verify hash history
- **Admin transfer**: Admin role can be transferred to a new address

### Data Structure

| Field       | Type      | Description                                      |
| ----------- | --------- | ------------------------------------------------ |
| `clientId`  | `string`  | MongoDB ObjectId as string (external identifier) |
| `hash`      | `bytes32` | SHA-256 hash truncated to 32 bytes               |
| `timestamp` | `uint256` | Block timestamp when recorded                    |
| `sequence`  | `uint256` | Sequential version number (1-indexed)            |
| `operation` | `string`  | "create" or "update"                             |

### Gas Optimization Notes

For production use, consider:

1. **Batch operations**: Add multiple hashes in one transaction
2. **Off-chain storage**: Store only hash roots on-chain, full history off-chain
3. **Merkle trees**: Use Merkle proofs for efficient verification
4. **Events for history**: Rely on events for historical queries instead of storage arrays

### Integration Approach

To integrate with a real blockchain:

1. **Backend signer**: Create a dedicated wallet for the backend service
2. **Transaction signing**: Sign transactions server-side, never expose private keys
3. **Gas management**: Implement gas price monitoring and retry logic
4. **Confirmation handling**: Wait for sufficient block confirmations before confirming writes
5. **Fallback storage**: Continue storing in MongoDB as fallback if blockchain write fails

---

## File Structure

```
Server/
├── models/
│   └── clientIntegrity.js    # Mongoose model for hash storage
├── utils/
│   └── integrity.js          # Hash computation and storage utilities
├── controllers/
│   └── user.js               # Added getClientHashes, verifyClientIntegrity
└── routes/
    └── user.js               # Added hash history routes

Client/
└── src/
    ├── Pages/Users/
    │   ├── Clients.jsx       # Updated with integrity history button
    │   └── IntegrityHistory.jsx  # New modal component
    └── redux/api/
        └── index.js          # Added getClientHashes, verifyClientHash
```

## Security Considerations

1. **Hash immutability**: Once stored, hashes cannot be modified
2. **Authentication required**: All endpoints require valid JWT token
3. **Role-based access**: Only employees and above can access hash history
4. **No sensitive data in hash**: Hash is derived from non-secret client fields
5. **Deterministic hashing**: Same input always produces same hash for verification
