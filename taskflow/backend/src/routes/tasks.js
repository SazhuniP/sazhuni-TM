// Task routes
const express = require("express");
const prisma = require("../lib/prisma");
const { verifyToken, requireAdmin } = require("../middleware/auth");

const router = express.Router();

// All task routes require a valid JWT token
router.use(verifyToken);

// ─── GET /api/tasks ───────────────────────────────────────────────────────────
// Get tasks
// Admins see all tasks; members see only their assigned tasks
router.get("/", async (req, res) => {
  try {
    let tasks;

    if (req.user.role === "admin") {
      // Admins see all tasks
      tasks = await prisma.task.findMany({
        include: {
          assignedTo: {
            select: { id: true, name: true, email: true },
          },
          project: {
            select: { id: true, title: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
    } else {
      // Members only see tasks assigned to them
      tasks = await prisma.task.findMany({
        where: { assignedToId: req.user.id },
        include: {
          assignedTo: {
            select: { id: true, name: true, email: true },
          },
          project: {
            select: { id: true, title: true },
          },
        },
        orderBy: { createdAt: "desc" },
      });
    }

    res.json(tasks);
  } catch (error) {
    console.error("Get tasks error:", error);
    res.status(500).json({ message: "Failed to fetch tasks." });
  }
});

// ─── POST /api/tasks ──────────────────────────────────────────────────────────
// Create a new task (admin only)
router.post("/", requireAdmin, async (req, res) => {
  try {
    const { title, description, dueDate, assignedToId, projectId } = req.body;

    if (!title || !projectId) {
      return res.status(400).json({ message: "Title and projectId are required." });
    }

    // Make sure the project exists
    const project = await prisma.project.findUnique({ where: { id: Number(projectId) } });
    if (!project) {
      return res.status(404).json({ message: "Project not found." });
    }

    // If assigning to a user, make sure that user exists
    if (assignedToId) {
      const assignee = await prisma.user.findUnique({ where: { id: Number(assignedToId) } });
      if (!assignee) {
        return res.status(404).json({ message: "Assigned user not found." });
      }
    }

    const task = await prisma.task.create({
      data: {
        title,
        description: description || "",
        status: "pending",
        dueDate: dueDate ? new Date(dueDate) : null,
        assignedToId: assignedToId ? Number(assignedToId) : null,
        projectId: Number(projectId),
      },
      include: {
        assignedTo: {
          select: { id: true, name: true, email: true },
        },
        project: {
          select: { id: true, title: true },
        },
      },
    });

    res.status(201).json(task);
  } catch (error) {
    console.error("Create task error:", error);
    res.status(500).json({ message: "Failed to create task." });
  }
});

// ─── PUT /api/tasks/:id ───────────────────────────────────────────────────────
// Update a task
// Admins can update everything; members can only update the status of their own tasks
router.put("/:id", async (req, res) => {
  try {
    const taskId = Number(req.params.id);
    const { title, description, status, dueDate, assignedToId, projectId } = req.body;

    // Find the task first
    const existingTask = await prisma.task.findUnique({ where: { id: taskId } });
    if (!existingTask) {
      return res.status(404).json({ message: "Task not found." });
    }

    // Members can only update tasks assigned to them, and only the status field
    if (req.user.role === "member") {
      if (existingTask.assignedToId !== req.user.id) {
        return res.status(403).json({ message: "You can only update your own tasks." });
      }

      // Members can only change the status
      const validStatuses = ["pending", "in_progress", "completed"];
      if (!status || !validStatuses.includes(status)) {
        return res.status(400).json({ message: "Invalid status. Use: pending, in_progress, completed" });
      }

      const updatedTask = await prisma.task.update({
        where: { id: taskId },
        data: { status },
        include: {
          assignedTo: { select: { id: true, name: true, email: true } },
          project: { select: { id: true, title: true } },
        },
      });

      return res.json(updatedTask);
    }

    // Admins can update all fields
    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (description !== undefined) updateData.description = description;
    if (status !== undefined) updateData.status = status;
    if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
    if (assignedToId !== undefined) updateData.assignedToId = assignedToId ? Number(assignedToId) : null;
    if (projectId !== undefined) updateData.projectId = Number(projectId);

    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: updateData,
      include: {
        assignedTo: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, title: true } },
      },
    });

    res.json(updatedTask);
  } catch (error) {
    console.error("Update task error:", error);
    res.status(500).json({ message: "Failed to update task." });
  }
});

module.exports = router;
