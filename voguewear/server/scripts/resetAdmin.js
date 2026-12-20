
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const readline = require("readline");
require("dotenv").config();

const Admin = require("../models/Admin");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const resetAdminPassword = async () => {
  try {
    const newPassword = await new Promise((resolve) => {
      rl.question("Enter your new admin password: ", resolve);
    });

    if (!newPassword || newPassword.length < 8) {
      console.log("Password must be at least 8 characters!");
      return;
    }

    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected!");

    const admin = await Admin.findOne({
      email: process.env.ADMIN_EMAIL,
    });

    if (!admin) {
      console.log("Admin account not found!");
      return;
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await Admin.updateOne(
      { _id: admin._id },
      { $set: { password: hashedPassword } }
    );

    console.log("Admin Password Reset Successfully!");
    console.log("Admin Email:", admin.email);

  } catch (error) {
    console.log("Password Reset Error:", error.message);
  } finally {
    rl.close();
    await mongoose.disconnect();
  }
};

resetAdminPassword();
