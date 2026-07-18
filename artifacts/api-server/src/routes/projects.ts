import { db, projectsTable, usersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { Router, type IRouter, type Request, type Response } from "express";

const router: IRouter = Router();

/** GET /api/projects — list current user's saved projects */
router.get("/projects", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "يجب تسجيل الدخول أولاً" });
    return;
  }

  const projects = await db
    .select()
    .from(projectsTable)
    .where(eq(projectsTable.userId, req.user.id))
    .orderBy(desc(projectsTable.uploadedAt));

  res.json({
    projects: projects.map((p) => ({
      id: p.id,
      fileName: p.fileName,
      fileSizeBytes: p.fileSizeBytes,
      publicKey: p.publicKey,
      uploadedAt: p.uploadedAt.toISOString(),
    })),
  });
});

/** POST /api/projects — save a project after successful APK upload */
router.post("/projects", async (req: Request, res: Response) => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "يجب تسجيل الدخول أولاً" });
    return;
  }

  const { fileName, fileSizeBytes, publicKey } = req.body as {
    fileName?: string;
    fileSizeBytes?: number;
    publicKey?: string;
  };

  if (!fileName || !fileSizeBytes || !publicKey) {
    res.status(400).json({ error: "بيانات المشروع غير مكتملة" });
    return;
  }

  // Upsert user row so FK constraint is satisfied
  await db
    .insert(usersTable)
    .values({ id: req.user.id, email: req.user.email ?? undefined })
    .onConflictDoNothing();

  const [project] = await db
    .insert(projectsTable)
    .values({
      userId: req.user.id,
      fileName,
      fileSizeBytes,
      publicKey,
    })
    .returning();

  res.status(201).json({
    id: project.id,
    fileName: project.fileName,
    fileSizeBytes: project.fileSizeBytes,
    publicKey: project.publicKey,
    uploadedAt: project.uploadedAt.toISOString(),
  });
});

export default router;
