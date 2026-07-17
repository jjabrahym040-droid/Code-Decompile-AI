import { Router } from "express";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } });
const router = Router();

/**
 * POST /api/appetize/upload
 * Accepts: multipart/form-data { file: <apk/aab binary> }
 *
 * Reads APPETIZE_API_KEY from the server environment (Replit Secrets).
 * Never requires or accepts API credentials from the browser.
 * Proxies the binary to Appetize.io and returns { publicKey }.
 */
router.post("/appetize/upload", upload.single("file"), async (req, res) => {
  const token = process.env.APPETIZE_API_KEY?.trim();
  if (!token) {
    res.status(503).json({
      error: "Appetize.io API key not configured on the server",
      detail:
        "Open Replit → Tools → Secrets (the padlock icon) and add the key APPETIZE_API_KEY with your Appetize.io API token.",
    });
    return;
  }

  if (!req.file) {
    res.status(400).json({ error: "No APK/AAB file received" });
    return;
  }

  const form = new FormData();
  form.append(
    "file",
    new Blob([req.file.buffer], { type: "application/octet-stream" }),
    req.file.originalname,
  );

  let appetizeRes: Response;
  try {
    appetizeRes = await fetch("https://api.appetize.io/v1/apps", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${token}:`).toString("base64")}`,
      },
      body: form,
    });
  } catch (err) {
    res.status(502).json({ error: "Failed to reach Appetize.io API", detail: String(err) });
    return;
  }

  const data = await appetizeRes.json().catch(() => null);
  if (!appetizeRes.ok) {
    res.status(appetizeRes.status).json({
      error: "Appetize.io returned an error",
      detail: (data as { message?: string })?.message ?? appetizeRes.statusText,
    });
    return;
  }

  res.json(data);
});

export default router;
