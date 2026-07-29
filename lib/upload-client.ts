export interface UploadResult {
  publicUrl: string;
  key: string;
  kind: "image" | "video";
}

/**
 * Uploads straight from the browser to R2 using a presigned URL. The file never
 * passes through the Next.js server, so Vercel's serverless body-size and
 * duration limits do not apply to large videos.
 */
export async function uploadFile(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<UploadResult> {
  const presignRes = await fetch("/api/upload/presign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      fileType: file.type,
      fileSize: file.size,
    }),
  });

  if (!presignRes.ok) {
    const data = await presignRes.json().catch(() => ({}));
    throw new Error(data.error ?? "Không lấy được link upload");
  }

  const { uploadUrl, publicUrl, key } = await presignRes.json();

  await putWithProgress(uploadUrl, file, onProgress);

  return {
    publicUrl,
    key,
    kind: file.type.startsWith("video/") ? "video" : "image",
  };
}

// XHR rather than fetch: fetch cannot report upload progress, and videos are
// large enough that users need feedback.
function putWithProgress(
  url: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", file.type);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`Upload thất bại (HTTP ${xhr.status})`));
    xhr.onerror = () => reject(new Error("Lỗi mạng khi upload"));

    xhr.send(file);
  });
}
