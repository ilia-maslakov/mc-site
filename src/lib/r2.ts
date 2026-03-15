import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";

const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT!,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY!,
    secretAccessKey: process.env.R2_SECRET_KEY!,
  },
});

export interface Build {
  distro: string;
  sha: string;
  url: string;
  date: Date;
}

export async function listBuilds(): Promise<Build[]> {
  const bucket = process.env.R2_BUCKET!;
  const publicUrl = process.env.R2_PUBLIC_URL || process.env.R2_ENDPOINT!;

  const res = await s3.send(
    new ListObjectsV2Command({
      Bucket: bucket,
      Prefix: "builds/",
      Delimiter: "/",
    })
  );

  const distros = (res.CommonPrefixes || [])
    .map((p) => p.Prefix!.replace("builds/", "").replace("/", ""))
    .filter(Boolean);

  const builds: Build[] = [];

  for (const distro of distros) {
    const objects = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: `builds/${distro}/`,
        Delimiter: "/",
      })
    );

    const shas = (objects.CommonPrefixes || [])
      .map((p) => {
        const parts = p.Prefix!.split("/").filter(Boolean);
        return parts[parts.length - 1];
      })
      .filter((s) => s !== "latest");

    // Get latest sha's info
    const latestObjects = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: `builds/${distro}/latest/`,
      })
    );

    const latestFile = latestObjects.Contents?.[0];
    const latestDate = latestFile?.LastModified || new Date();

    // Find the most recent non-latest sha
    const latestSha = shas[shas.length - 1] || "latest";

    builds.push({
      distro,
      sha: latestSha,
      url: `${publicUrl}/${bucket}/builds/${distro}/latest/mc`,
      date: latestDate,
    });
  }

  return builds.sort((a, b) => a.distro.localeCompare(b.distro));
}
