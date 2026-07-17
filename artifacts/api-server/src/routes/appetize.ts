import { Router } from "express";
import multer from "multer";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 500 * 1024 * 1024 } });
const router = Router();

/**
 * POST /api/appetize/upload
 * Accepts: multipart/form-data { file: <apk/aab binary>, token: <appetize api token> }
 * Proxies the upload to Appetize.io v1 API and returns { publicKey }.
 * Runs server-side to avoid CORS restrictions on the Appetize API.
 */
router.post("/appetize/upload", upload.single("file"), async (req, res) => {
  const token = (req.body as { token?: string }).token?.trim();
  if (!token) {
    res.status(400).json({ error: "Missing Appetize.io API token" });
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
