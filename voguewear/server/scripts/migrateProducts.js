
const mongoose = require("mongoose");
require("dotenv").config();

const migrateProducts = async () => {
  let sourceDB;
  let targetDB;

  try {
    const targetURI = process.env.MONGO_URI;

    const sourceURI = targetURI.replace(
      "/voguewear",
      "/test"
    );

    if (sourceURI === targetURI) {
      throw new Error("Could not identify source database URI.");
    }

    sourceDB = await mongoose
      .createConnection(sourceURI)
      .asPromise();

    targetDB = await mongoose
      .createConnection(targetURI)
      .asPromise();

    console.log("Source:", sourceDB.name);
    console.log("Target:", targetDB.name);

    const sourceProducts = await sourceDB
      .collection("products")
      .find({})
      .toArray();

    const targetCount = await targetDB
      .collection("products")
      .countDocuments();

    console.log("Products found:", sourceProducts.length);

    if (targetCount > 0) {
      throw new Error(
        "Target database already has products. Migration stopped."
      );
    }

    if (sourceProducts.length === 0) {
      throw new Error("No products found in source database.");
    }

    await targetDB
      .collection("products")
      .insertMany(sourceProducts);

    console.log("Migration Successful!");
    console.log("Products copied:", sourceProducts.length);

  } catch (error) {
    console.error("Migration Error:", error.message);
  } finally {
    if (sourceDB) await sourceDB.close();
    if (targetDB) await targetDB.close();
  }
};

migrateProducts();
