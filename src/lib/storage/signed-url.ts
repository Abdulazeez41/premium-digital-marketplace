import "server-only";

import { GetObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

import { getEnv } from "@/lib/env";

let s3ClientInstance: S3Client | null = null;

export function getS3Client() {
  if (s3ClientInstance && process.env.NODE_ENV !== "test") {
    return s3ClientInstance;
  }
  const env = getEnv();
  s3ClientInstance = new S3Client({
    region: env.STORAGE_REGION || "us-east-1",
    ...(env.STORAGE_ENDPOINT ? { endpoint: env.STORAGE_ENDPOINT } : {}),
    forcePathStyle: env.STORAGE_DRIVER === "r2",
    credentials: {
      accessKeyId: env.STORAGE_ACCESS_KEY_ID,
      secretAccessKey: env.STORAGE_SECRET_ACCESS_KEY,
    },
  });
  return s3ClientInstance;
}

export async function createSignedUrl(storageKey: string, expiresInSeconds = 60 * 10) {
  const env = getEnv();
  const client = getS3Client();

  return getSignedUrl(
    client,
    new GetObjectCommand({
      Bucket: env.STORAGE_BUCKET,
      Key: storageKey,
    }),
    { expiresIn: expiresInSeconds },
  );
}
