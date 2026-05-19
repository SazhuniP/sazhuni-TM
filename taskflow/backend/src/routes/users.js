// User routes
const express = require("express");
const prisma = require("../lib/prisma");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// All user routes require a valid JWT token
router.use(verifyToken);

// ─── GET /api/users ───────────────────────────────────────────────────────────
// Get all users (admin only)
// Used when assigning tasks to members
router.get("/", requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        createdAt: true,
        // Never return the password field!
      },
      orderBy: { createdAt: "desc" },
    });

    res.json(users);
  } catch (error) {
    console.error("Get users error:", error);
    res.status(500).json({ message: "Failed to fetch users." });
  }
});

module.exports = router;
