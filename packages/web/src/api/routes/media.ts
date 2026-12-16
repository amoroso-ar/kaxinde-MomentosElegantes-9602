import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { Hono } from "hono";
import { getAdminFromHeaders } from "../lib/admin-auth";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
]);

function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  const expected = process.env.APP_ORIGIN ?? new URL(request.url).origin;
  return origin === expected;
}

function hasValidSignature(type: string, bytes: Uint8Array) {
  if (type === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (type === "image/png") {
    return bytes.length >= 8 &&
      bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e &&
      bytes[3] === 0x47 && bytes[4] === 0x0d && bytes[5] === 0x0a &&
      bytes[6] === 0x1a && bytes[7] === 0x0a;
  }
  if (type === "image/webp") {
    return bytes.length >= 12 &&
      String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" &&
      String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  }
  return false;
}

export function registerMediaRoutes(app: Hono) {
  app.post("/api/admin/media", async (c) => {
    if (!isSameOrigin(c.req.raw)) return c.json({ error: "Origem não autorizada." }, 403);
    const admin = await getAdminFromHeaders(c.req.raw.headers);
    if (!admin) return c.json({ error: "Inicie sessão para continuar." }, 401);

    const endpoint = process.env.S3_ENDPOINT;
    const bucket = process.env.S3_BUCKET;
    const accessKeyId = process.env.S3_ACCESS_KEY_ID;
    const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY;
    const publicBaseUrl = process.env.S3_PUBLIC_BASE_URL;
    if (!endpoint || !bucket || !accessKeyId || !secretAccessKey || !publicBaseUrl) {
      return c.json({ error: "O armazenamento de imagens ainda não está configurado neste ambiente." }, 503);
    }

    const declaredLength = Number(c.req.header("content-length"));
    if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES + 64 * 1024) {
      return c.json({ error: "O envio excede o limite de 4 MB." }, 413);
    }

    const form = await c.req.formData().catch(() => null);
    const file = form?.get("image");
    if (!(file instanceof File) || file.size < 1 || file.size > MAX_IMAGE_BYTES) {
      return c.json({ error: "Escolha uma imagem até 4 MB." }, 400);
    }
    const extension = allowedTypes.get(file.type);
    if (!extension) return c.json({ error: "Formato não suportado. Use JPEG, PNG ou WebP." }, 415);

    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!hasValidSignature(file.type, bytes)) {
      return c.json({ error: "O ficheiro não corresponde a uma imagem válida." }, 400);
    }

    const key = `kaxinde/media/${crypto.randomUUID()}.${extension}`;
    const client = new S3Client({
      endpoint,
      region: process.env.S3_REGION ?? "auto",
      forcePathStyle: true,
      credentials: { accessKeyId, secretAccessKey },
    });

    try {
      await client.send(new PutObjectCommand({
        Bucket: bucket,
        Key: key,
        Body: bytes,
        ContentType: file.type,
        CacheControl: "public, max-age=31536000, immutable",
      }));
      const base = publicBaseUrl.replace(/\/$/, "");
      return c.json({ key, url: `${base}/${key}` }, 201);
    } catch {
      return c.json({ error: "Não foi possível guardar a imagem no armazenamento externo." }, 502);
    } finally {
      client.destroy();
    }
  });
}
