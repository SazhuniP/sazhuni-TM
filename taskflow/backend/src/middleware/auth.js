// Authentication & Authorization middleware
const jwt = require("jsonwebtoken");

/**
 * verifyToken - checks that the request has a valid JWT token
 * Attach the decoded user info to req.user so routes can use it
 */
const verifyToken = (req, res, next) => {
  // The token is sent in the Authorization header as: "Bearer <token>"
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // grab the token part

  if (!token) {
    return res.status(401).json({ message: "Access denied. No token provided." });
  }

  try {
    // Verify the token using our secret key
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach user info { id, email, role } to the request
    next(); // move on to the actual route handler
  } catch (error) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

/**
 * requireAdmin - only allows users with the "admin" role to proceed
 * Must be used AFTER verifyToken
 */
const requireAdmin = (req, res, next) => {
  if (req.user.role !== "admin") {
    return res.status(403).json({ message: "Access denied. Admins only." });
  }
  next();
};

module.exports = { verifyToken, requireAdmin };
