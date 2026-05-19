const bcrypt = require("bcryptjs");
const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const demoPassword = "demo1234";

const demoUsers = [
  { name: "Aarav Sharma", email: "admin@taskflow.demo", role: "admin" },
  { name: "Maya Patel", email: "maya@taskflow.demo", role: "member" },
  { name: "Rohan Mehta", email: "rohan@taskflow.demo", role: "member" },
  { name: "Isha Kapoor", email: "isha@taskflow.demo", role: "member" },
  { name: "Neel Verma", email: "neel@taskflow.demo", role: "member" },
];

const demoProjects = [
  {
    title: "Website Redesign",
    description: "Refresh the marketing website with a cleaner dashboard-style experience.",
    tasks: [
      ["Audit current homepage sections", "Document weak points and quick wins.", "completed", -9, "maya@taskflow.demo"],
      ["Build responsive dashboard hero", "Create hero, theme picker, and stat panels.", "completed", -3, "rohan@taskflow.demo"],
      ["Polish mobile navigation", "Tighten spacing and test small viewport behavior.", "in_progress", 2, "isha@taskflow.demo"],
      ["Write launch checklist", "Prepare final release checklist for deploy day.", "pending", 5, "neel@taskflow.demo"],
    ],
  },
  {
    title: "Mobile App MVP",
    description: "Plan the first version of the TaskFlow mobile companion.",
    tasks: [
      ["Define MVP user journeys", "Map signup, dashboard, task update, and notifications.", "completed", -5, "maya@taskflow.demo"],
      ["Create wireframes", "Draft simple screens for task browsing and status updates.", "in_progress", 1, "isha@taskflow.demo"],
      ["Review push notification rules", "Decide which events should alert users.", "pending", 7, "rohan@taskflow.demo"],
      ["Prepare prototype demo", "Collect screens into a short stakeholder walkthrough.", "pending", 12, "neel@taskflow.demo"],
    ],
  },
  {
    title: "Analytics Dashboard",
    description: "Add reporting views for productivity, workload, and deadlines.",
    tasks: [
      ["Design workload summary", "Show open tasks by teammate.", "completed", -2, "rohan@taskflow.demo"],
      ["Add completion trend chart", "Track finished work over time.", "in_progress", 3, "maya@taskflow.demo"],
      ["Create overdue report", "Highlight tasks past due by project.", "pending", -1, "isha@taskflow.demo"],
      ["Export report data", "Allow admins to export dashboard numbers.", "pending", 10, null],
    ],
  },
  {
    title: "Customer Onboarding",
    description: "Improve the first-week experience for new teams using TaskFlow.",
    tasks: [
      ["Draft welcome email copy", "Explain setup steps and invite teammates.", "completed", -7, "neel@taskflow.demo"],
      ["Build sample workspace template", "Create starter projects and tasks for new users.", "in_progress", 4, "maya@taskflow.demo"],
      ["Add onboarding checklist", "Show setup progress in the app.", "pending", 6, "isha@taskflow.demo"],
      ["Collect beta feedback", "Interview early users after onboarding.", "pending", 14, "rohan@taskflow.demo"],
    ],
  },
  {
    title: "Internal Operations",
    description: "Coordinate internal process improvements and recurring work.",
    tasks: [
      ["Clean duplicate task labels", "Standardize project task naming.", "completed", -11, "neel@taskflow.demo"],
      ["Update team meeting agenda", "Add dashboard metrics to weekly review.", "in_progress", 0, "maya@taskflow.demo"],
      ["Review access roles", "Confirm admin/member permissions are correct.", "pending", 8, "rohan@taskflow.demo"],
      ["Archive stale tasks", "Move outdated work out of active views.", "pending", null, null],
    ],
  },
];

function dueDateFromOffset(offset) {
  if (offset === null) return null;
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + offset);
  return date;
}

async function main() {
  const password = await bcrypt.hash(demoPassword, 10);

  const usersByEmail = {};
  for (const user of demoUsers) {
    usersByEmail[user.email] = await prisma.user.upsert({
      where: { email: user.email },
      update: {
        name: user.name,
        role: user.role,
        password,
      },
      create: {
        ...user,
        password,
      },
    });
  }

  const demoProjectTitles = demoProjects.map((project) => project.title);
  const existingDemoProjects = await prisma.project.findMany({
    where: { title: { in: demoProjectTitles } },
    select: { id: true },
  });
  const existingDemoProjectIds = existingDemoProjects.map((project) => project.id);

  if (existingDemoProjectIds.length > 0) {
    await prisma.task.deleteMany({
      where: { projectId: { in: existingDemoProjectIds } },
    });
    await prisma.project.deleteMany({
      where: { id: { in: existingDemoProjectIds } },
    });
  }

  const admin = usersByEmail["admin@taskflow.demo"];

  for (const project of demoProjects) {
    await prisma.project.create({
      data: {
        title: project.title,
        description: project.description,
        createdById: admin.id,
        tasks: {
          create: project.tasks.map(([title, description, status, offset, assigneeEmail]) => ({
            title,
            description,
            status,
            dueDate: dueDateFromOffset(offset),
            assignedToId: assigneeEmail ? usersByEmail[assigneeEmail].id : null,
          })),
        },
      },
    });
  }

  console.log("Demo data seeded successfully.");
  console.log(`Admin login: admin@taskflow.demo / ${demoPassword}`);
  console.log(`Member login: maya@taskflow.demo / ${demoPassword}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
