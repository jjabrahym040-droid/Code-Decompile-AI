import { Router, type IRouter, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router: IRouter = Router();

/**
 * POST /api/auth/login
 * Body: { email, password }
 * Creates account if email not found; verifies password if found.
 * Sets session on success.
 */
router.post("/auth/login", async (req: Request, res: Response) => {
  const { email, password } = req.body as { email?: string; password?: string };

  if (!email || !password) {
    res.status(400).json({ error: "البريد الإلكتروني وكلمة المرور مطلوبان" });
    return;
  }
  if (password.length < 6) {
    res.status(400).json({ error: "كلمة المرور يجب أن تكون 6 أحرف على الأقل" });
    return;
  }

  try {
    const [existing] = await db
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email.toLowerCase().trim()));

    if (existing) {
      // Login: verify password
      const valid = await bcrypt.compare(password, existing.passwordHash ?? "");
      if (!valid) {
        res.status(401).json({ error: "كلمة المرور غير صحيحة" });
        return;
      }
      req.session.userId = existing.id;
      req.session.email = existing.email;
      req.session.save(() => {
        res.json({ user: { id: existing.id, email: existing.email } });
      });
    } else {
      // Register: create new account
      const hash = await bcrypt.hash(password, 10);
      const [created] = await db
        .insert(usersTable)
        .values({ email: email.toLowerCase().trim(), passwordHash: hash })
        .returning();
      req.session.userId = created.id;
      req.session.email = created.email;
      req.session.save(() => {
        res.status(201).json({ user: { id: created.id, email: created.email } });
      });
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "خطأ في الخادم — حاول مرة أخرى" });
  }
});

/** GET /api/auth/user — returns current session user or { user: null } */
router.get("/auth/user", (req: Request, res: Response) => {
  if (req.session.userId) {
    res.json({ user: { id: req.session.userId, email: req.session.email } });
  } else {
    res.json({ user: null });
  }
});

/** POST /api/auth/logout — destroys session */
router.post("/auth/logout", (req: Request, res: Response) => {
  req.session.destroy(() => {
    res.clearCookie("sid");
    res.json({ success: true });
  });
});

export default router;
