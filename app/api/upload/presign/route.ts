import { randomUUID } from "node:crypto";

import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextRequest, NextResponse } from "next/server";

import { handleRouteError } from "@/lib/api";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getR2Config, getS3Client } from "@/lib/s3";
import { presignSchema } from "@/lib/validators";

const URL_TTL_SECONDS = 300; // 5 minutes

export async function POST(req: NextRequest) {
  try {
    await requireUser();

    const { filename, fileType, fileSize } = presignSchema.parse(
      await req.json(),
    );

    const { bucket, publicBaseUrl } = getR2Config();

    // Never build the key from the user-supplied filename — only take a
    // conservative extension off it and generate the rest ourselves.
    const ext = extensionFor(filename, fileType);
    const key = `uploads/${new Date().toISOString().slice(0, 10)}/${randomUUID()}${ext}`;

    const uploadUrl = await getSignedUrl(
      getS3Client(),
      new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        ContentType: fileType,
        ContentLength: fileSize,
      }),
      { expiresIn: URL_TTL_SECONDS },
    );

    const publicUrl = `${publicBaseUrl}/${key}`;

    // Record the asset up front so orphaned objects are traceable even if the
    // post is never saved.
    await db.mediaAsset.create({
      data: {
        url: publicUrl,
        key,
        type: fileType.startsWith("video/") ? "video" : "image",
      },
    });

    return NextResponse.json({ uploadUrl, publicUrl, key });
  } catch (error) {
    return handleRouteError(error);
  }
}

const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

function extensionFor(filename: string, fileType: string): string {
  const fromName = filename.toLowerCase().match(/\.[a-z0-9]{1,5}$/)?.[0];
  return fromName ?? EXT_BY_TYPE[fileType] ?? "";
}
