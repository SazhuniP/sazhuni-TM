// Project routes
const express = require("express");
const prisma = require("../lib/prisma");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// All project routes require a valid JWT token
router.use(verifyToken);

// ─── GET /api/projects ────────────────────────────────────────────────────────
// Get all projects
// Admins see all projects; members see projects that have tasks assigned to them
router.get("/", async (req, res) => {
  try {
    let projects;

    if (req.user.role === "admin") {
      // Admins can see all projects with task counts
      projects = await prisma.project.findMany({
        include: {
          createdBy: {
            select: { id: true, name: true, email: true },
          },
          tasks: {
            select: { id: true, status: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
    } else {
      // Members only see projects where they have assigned tasks
      projects = await prisma.project.findMany({
        where: {
          tasks: {
            some: { assignedToId: req.user.id },
          },
        },
        include: {
          createdBy: {
            select: { id: true, name: true, email: true },
          },
          tasks: {
            where: { assignedToId: req.user.id },
            select: { id: true, status: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
    }

    res.json(projects);
  } catch (error) {
    console.error("Get projects error:", error);
    res.status(500).json({ message: "Failed to fetch projects." });
  }
});

// ─── POST /api/projects ───────────────────────────────────────────────────────
// Create a new project (admin only)
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Project title is required." });
    }

    const project = await prisma.project.create({
      data: {
        title,
        description: description || "",
        createdById: req.user.id, // the logged-in admin created this
      },
      include: {
        createdBy: {
          select: { id: true, name: true, email: true },
        },
      },
    });

    res.status(201).json(project);
  } catch (error) {
    console.error("Create project error:", error);
    res.status(500).json({ message: "Failed to create project." });
  }
});

module.exports = router;
