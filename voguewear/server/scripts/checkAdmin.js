
const mongoose = require("mongoose");
require("dotenv").config();

const Admin = require("../models/Admin");

const checkAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    console.log("Connected Database:", mongoose.connection.name);

    const admins = await Admin.find(
      {},
      { name: 1, email: 1, role: 1 }
    ).lean();

    console.log("Total Admins:", admins.length);
    console.log("Admin List:", admins);

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

checkAdmin();
