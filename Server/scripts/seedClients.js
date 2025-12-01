#!/usr/bin/env node

// Seed Script for Client Demo Data
// This script creates sample client records for testing and demonstration.

//  Usage:
//    node scripts/seedClients.js           # Uses default MongoDB URL
//    node scripts/seedClients.js --clear   # Clear existing clients before seeding
//    node scripts/seedClients.js --help    # Show help

// Environment Variables:
//   COMPASS_URL or ATLAS_URL - MongoDB connection string

import mongoose from "mongoose";
import dotenv from "dotenv";
import { fileURLToPath } from "url";
import { dirname, join } from "path";

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, "../.env") });

// Import User model
import User from "../models/user.js";

// ============ SAMPLE CLIENT DATA ============

const sampleClients = [
  {
    firstName: "John",
    lastName: "Doe",
    username: "johndoe",
    email: "john.doe@example.com",
    phone: "1234567890",
    city: "New York",
    CNIC: "12345-1234567-1",
    role: "client",
  },
  {
    firstName: "Jane",
    lastName: "Smith",
    username: "janesmith",
    email: "jane.smith@example.com",
    phone: "0987654321",
    city: "Los Angeles",
    CNIC: "98765-9876543-2",
    role: "client",
  },
  {
    firstName: "Michael",
    lastName: "Johnson",
    username: "mjohnson",
    email: "michael.j@example.com",
    phone: "5551234567",
    city: "Chicago",
    CNIC: "55512-3456789-3",
    role: "client",
  },
  {
    firstName: "Emily",
    lastName: "Brown",
    username: "emilybrown",
    email: "emily.brown@example.com",
    phone: "5559876543",
    city: "Houston",
    CNIC: "55598-7654321-4",
    role: "client",
  },
  {
    firstName: "David",
    lastName: "Wilson",
    username: "davidw",
    email: "david.wilson@example.com",
    phone: "5555551234",
    city: "Phoenix",
    CNIC: "55555-5123456-5",
    role: "client",
  },
  {
    firstName: "Sarah",
    lastName: "Taylor",
    username: "saraht",
    email: "sarah.taylor@example.com",
    phone: "5556667890",
    city: "Philadelphia",
    role: "client",
  },
  {
    firstName: "James",
    lastName: "Anderson",
    username: "janderson",
    email: "james.a@example.com",
    phone: "5557778901",
    city: "San Antonio",
    role: "client",
  },
  {
    firstName: "Jessica",
    lastName: "Thomas",
    username: "jessicathomas",
    email: "jessica.t@example.com",
    phone: "5558889012",
    city: "San Diego",
    CNIC: "55588-8901234-8",
    role: "client",
  },
  {
    firstName: "Robert",
    lastName: "Jackson",
    username: "robjackson",
    email: "robert.jackson@example.com",
    phone: "5559990123",
    city: "Dallas",
    role: "client",
  },
  {
    firstName: "Amanda",
    lastName: "White",
    username: "amandaw",
    email: "amanda.white@example.com",
    phone: "5550001234",
    city: "San Jose",
    CNIC: "55500-0123456-0",
    role: "client",
  },
];

// ============ HELPER FUNCTIONS ============

const showHelp = () => {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║               Client Seed Script                              ║
╚══════════════════════════════════════════════════════════════╝

Usage: node scripts/seedClients.js [options]

Options:
  --clear    Clear existing client records before seeding
  --count N  Number of clients to seed (default: all 10)
  --help     Show this help message

Examples:
  node scripts/seedClients.js              # Seed all sample clients
  node scripts/seedClients.js --clear      # Clear and reseed
  node scripts/seedClients.js --count 5    # Seed only 5 clients

Environment:
  Set COMPASS_URL or ATLAS_URL in .env file for MongoDB connection
`);
};

const parseArgs = () => {
  const args = process.argv.slice(2);
  const options = {
    clear: false,
    count: sampleClients.length,
    help: false,
  };

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--clear") {
      options.clear = true;
    } else if (args[i] === "--count" && args[i + 1]) {
      options.count = parseInt(args[i + 1], 10);
      i++;
    } else if (args[i] === "--help" || args[i] === "-h") {
      options.help = true;
    }
  }

  return options;
};

const connectDB = async () => {
  const connectionUrl =
    process.env.COMPASS_URL ||
    process.env.ATLAS_URL ||
    "mongodb://localhost:27017/growmarketing";

  console.log("📡 Connecting to MongoDB...");
  console.log(
    `   URL: ${connectionUrl.replace(/\/\/[^:]+:[^@]+@/, "//<credentials>@")}`
  );

  await mongoose.connect(connectionUrl);
  console.log("✅ Connected to MongoDB successfully\n");
};

const clearClients = async () => {
  console.log("🗑️  Clearing existing client records...");
  const result = await User.deleteMany({ role: "client" });
  console.log(`   Deleted ${result.deletedCount} client(s)\n`);
};

const seedClients = async (count) => {
  console.log(`🌱 Seeding ${count} client(s)...\n`);

  const clientsToSeed = sampleClients.slice(0, count);
  const results = {
    success: 0,
    failed: 0,
    errors: [],
  };

  for (const clientData of clientsToSeed) {
    try {
      // Check if client already exists
      const existing = await User.findOne({
        $or: [
          { email: clientData.email },
          { username: clientData.username },
          { phone: clientData.phone },
        ],
      });

      if (existing) {
        console.log(`   ⏭️  Skipping ${clientData.username} (already exists)`);
        results.failed++;
        continue;
      }

      const client = await User.create(clientData);
      console.log(
        `   ✅ Created: ${client.firstName} ${client.lastName} (${client.username})`
      );
      results.success++;
    } catch (err) {
      console.log(`   ❌ Failed: ${clientData.username} - ${err.message}`);
      results.failed++;
      results.errors.push({ client: clientData.username, error: err.message });
    }
  }

  return results;
};

const printSummary = (results) => {
  console.log("\n" + "═".repeat(50));
  console.log("                    SUMMARY");
  console.log("═".repeat(50));
  console.log(`   ✅ Successfully created: ${results.success}`);
  console.log(`   ❌ Failed/Skipped:       ${results.failed}`);
  console.log("═".repeat(50));

  if (results.errors.length > 0) {
    console.log("\nErrors:");
    results.errors.forEach((e) => {
      console.log(`   - ${e.client}: ${e.error}`);
    });
  }
};

const listClients = async () => {
  console.log("\n📋 Current clients in database:\n");
  const clients = await User.find({ role: "client" })
    .select("firstName lastName username email phone city createdAt")
    .sort({ createdAt: -1 })
    .lean();

  if (clients.length === 0) {
    console.log("   No clients found.");
    return;
  }

  console.log(
    "   ID                         | Name                | Username        | Email"
  );
  console.log("   " + "-".repeat(90));

  clients.forEach((c) => {
    const name = `${c.firstName || ""} ${c.lastName || ""}`.trim().padEnd(20);
    const username = (c.username || "").padEnd(15);
    console.log(`   ${c._id} | ${name} | ${username} | ${c.email || "N/A"}`);
  });

  console.log(`\n   Total: ${clients.length} client(s)`);
};

// ============ MAIN ============

const main = async () => {
  const options = parseArgs();

  if (options.help) {
    showHelp();
    process.exit(0);
  }

  console.log("\n" + "═".repeat(50));
  console.log("        GrowMarketing Client Seed Script");
  console.log("═".repeat(50) + "\n");

  try {
    await connectDB();

    if (options.clear) {
      await clearClients();
    }

    const results = await seedClients(options.count);
    printSummary(results);

    await listClients();

    console.log("\n✨ Seed script completed successfully!\n");
  } catch (err) {
    console.error("\n❌ Seed script failed:", err.message);
    console.error(err.stack);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("📡 Disconnected from MongoDB\n");
  }
};

main();
