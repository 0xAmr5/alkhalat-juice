import admin from "firebase-admin";

if (!admin.apps.length) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT || "{}");
  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
  });
}

// Rate Limit بسيط في الذاكرة (20 طلب في الدقيقة لكل IP)
const rateMap = new Map();

export async function verifyAdminRequest(req, res) {
  const allowedOrigin = process.env.ALLOWED_ORIGIN; // مثال: https://juice-dairut.vercel.app
  const origin = req.headers.origin;

  if (allowedOrigin && origin && origin !== allowedOrigin) {
    res.status(403).json({ error: "Origin not allowed" });
    return false;
  }

  if (allowedOrigin) {
    res.setHeader("Access-Control-Allow-Origin", allowedOrigin);
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return false;
  }

  if (req.method !== "POST") {
    res.status(405).json({ error: "Method Not Allowed" });
    return false;
  }

  // فحص Rate Limit
  const ip = req.headers["x-forwarded-for"] || req.socket?.remoteAddress || "unknown";
  const now = Date.now();
  const record = rateMap.get(ip) || { count: 0, start: now };
  if (now - record.start > 60000) {
    record.count = 1;
    record.start = now;
  } else {
    record.count += 1;
  }
  rateMap.set(ip, record);

  if (record.count > 20) {
    res.status(429).json({ error: "Too many requests" });
    return false;
  }

  // فحص التوكن وصلاحية المالك
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Missing token" });
    return false;
  }

  const idToken = authHeader.split("Bearer ")[1];
  try {
    const decoded = await admin.auth().verifyIdToken(idToken);
    if (decoded.uid !== process.env.ADMIN_UID) {
      res.status(403).json({ error: "Forbidden: Not admin" });
      return false;
    }
    return true;
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
    return false;
  }
}