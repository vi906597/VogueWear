
const jwt = require("jsonwebtoken");

const verifyCustomer = (req, res, next) => {
  try {
    // Authorization header से token लेना
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Please login first",
      });
    }

    // Bearer हटाकर token लेना
    const token = authHeader.split(" ")[1];

    // Token verify करना
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // केवल customer को allow करना
    if (decoded.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Customer access only",
      });
    }

    req.customerId = decoded.id;

    next();

  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "Invalid or expired login session",
    });
  }
};

module.exports = verifyCustomer;
