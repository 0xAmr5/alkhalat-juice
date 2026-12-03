export async function uploadImageToCloudinary(file) {
  const sigRes = await fetch("/api/sign-upload", { method: "POST" });
  if (!sigRes.ok) {
    throw new Error("تعذر الحصول على توقيع الرفع من السيرفر");
  }
  const { timestamp, signature, apiKey, cloudName, folder } = await sigRes.json();

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp);
  formData.append("signature", signature);
  formData.append("folder", folder);

  const uploadRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/upload`, {
    method: "POST",
    body: formData
  });

  if (!uploadRes.ok) {
    throw new Error("فشل رفع الصورة إلى Cloudinary");
  }

  const data = await uploadRes.json();
  return {
    url: data.secure_url,
    publicId: data.public_id
  };
}

export async function deleteImageFromCloudinary(publicId) {
  if (!publicId) return;
  try {
    await fetch("/api/delete-image", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ publicId })
    });
  } catch (err) {
    console.warn("Cloudinary delete skipped:", err);
  }
}

export function formatOrderTime(ts) {
  if (!ts) return "الآن";
  const date = typeof ts.toDate === "function" ? ts.toDate() : new Date(ts);
  if (isNaN(date.getTime())) return "الآن";
  return date.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" });
}