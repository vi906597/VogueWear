const mongoose = require("mongoose");
require("dotenv").config();

const checkOldProducts = async () => {
  try {
    const oldURI = process.env.MONGO_URI.replace(
      "/voguewear",
      "/test"
    );

    await mongoose.connect(oldURI);

    console.log("Connected Database:", mongoose.connection.name);

    const products = await mongoose.connection
      .collection("products")
      .find({})
      .toArray();

    console.log("Old Products Count:", products.length);
    console.log("Products:", products);

  } catch (error) {
    console.log("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

checkOldProducts();
