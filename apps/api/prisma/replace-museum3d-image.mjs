// Thay ảnh của một hiện vật đã xuất bản (tạo phiên bản mới rồi xuất bản, dữ liệu mẫu).
// Chạy trong container api: node replace-museum3d-image.mjs <mã hiện vật> <file ảnh>
import { PrismaClient } from '@prisma/client';
import { Client } from 'minio';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename } from 'node:path';
import sharp from 'sharp';
import { validateResource } from '../dist/content/resource-validation.js';

const [code, path] = process.argv.slice(2);
const prisma = new PrismaClient();
const storage = new Client({
  endPoint: process.env.MINIO_ENDPOINT ?? 'localhost',
  port: Number(process.env.MINIO_PORT ?? 9000),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});
const bucket = process.env.MINIO_BUCKET ?? 'museum-assets';
const note = 'Thay ảnh hiện vật (dữ liệu mẫu).';

async function replace(users) {
  const artifact = await prisma.artifact.findUnique({ where: { accessionNumber: code }, select: { id: true, deletedAt: true } });
  if (!artifact || artifact.deletedAt) throw new Error(`Không có hiện vật mã ${code}`);
  const current = await prisma.publication.findFirst({
    where: { artifactId: artifact.id, locale: 'vi', status: 'PUBLISHED' },
    include: { revision: { include: { media: { include: { media: true } } } } },
  });
  if (!current) throw new Error('Hiện vật chưa xuất bản');
  const old = current.revision;
  const cover = [...old.media].sort((x, y) => x.displayOrder - y.displayOrder).find((item) => item.media.kind === 'IMAGE');
  if (!cover) throw new Error('Hiện vật không có ảnh để thay');

  const source = await sharp(await readFile(path)).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 88 }).toBuffer();
  const checksum = createHash('sha256').update(source).digest('hex');
  const image = await validateResource(source, { size: BigInt(source.length), checksum, mime: 'image/jpeg' });

  const mediaId = randomUUID();
  const objectKey = `museum3d/${artifact.id}/${mediaId}.jpg`;
  const label = old.publicName;
  await storage.putObject(bucket, objectKey, image.bytes, image.bytes.length, { 'Content-Type': image.mime });
  try {
    await prisma.$transaction(async (tx) => {
      await tx.mediaFile.create({ data: { id: mediaId, artifactId: artifact.id, uploadedBy: users.editor, objectKey, originalName: basename(path),
        declaredMime: image.mime, detectedMime: image.mime, byteSize: BigInt(image.bytes.length), checksumSha256: createHash('sha256').update(image.bytes).digest('hex'), status: 'READY', kind: 'IMAGE',
        title: label, credit: 'Chưa xác định nguồn', license: 'Chưa xác định quyền sử dụng', finalizedAt: new Date() } });
      const last = await tx.artifactRevision.aggregate({ where: { artifactId: artifact.id, locale: 'vi' }, _max: { revisionNumber: true } });
      // Gỡ bản đang xuất bản trước, giống luồng publish của CMS.
      await tx.artifactRevision.update({ where: { id: old.id }, data: { status: 'SUPERSEDED', version: { increment: 1 } } });
      await tx.workflowEvent.create({ data: { revisionId: old.id, fromStatus: 'PUBLISHED', toStatus: 'SUPERSEDED', actorId: users.publisher, reason: note } });
      await tx.publication.update({ where: { id: current.id }, data: { status: 'UNPUBLISHED', unpublishedAt: new Date(), unpublishReason: 'Superseded' } });
      const media = old.media.map(({ mediaId: id, caption, altText, displayOrder }) => (
        id === cover.mediaId ? { mediaId, caption: label, altText: label, displayOrder } : { mediaId: id, caption, altText, displayOrder }));
      const revision = await tx.artifactRevision.create({ data: { artifactId: artifact.id, locale: 'vi', revisionNumber: (last._max.revisionNumber ?? 0) + 1,
        title: old.title, publicName: old.publicName, descriptionText: old.descriptionText, artifactType: old.artifactType, metadata: old.metadata,
        createdBy: users.editor, status: 'PUBLISHED', version: 4, media: { create: media } } });
      const stages = [['DRAFT', users.editor], ['PENDING', users.editor], ['APPROVED', users.reviewer], ['PUBLISHED', users.publisher]];
      for (const [step, [status, actorId]] of stages.entries()) {
        await tx.workflowEvent.create({ data: { revisionId: revision.id, fromStatus: stages[step - 1]?.[0] ?? null, toStatus: status, actorId, reason: note } });
      }
      await tx.publication.create({ data: { artifactId: artifact.id, revisionId: revision.id, locale: 'vi', publishedBy: users.publisher } });
      await tx.auditEvent.create({ data: { actorType: 'SYSTEM', action: 'MUSEUM3D_IMAGE_REPLACED', resourceType: 'ARTIFACT', resourceId: artifact.id, redactedChanges: { code } } });
    });
  } catch (error) {
    await storage.removeObject(bucket, objectKey).catch(() => {});
    throw error;
  }
}

async function main() {
  if (!code || !path) throw new Error('Thiếu mã hiện vật hoặc đường dẫn ảnh.');
  const users = {};
  for (const name of ['editor', 'reviewer', 'publisher']) {
    const user = await prisma.user.findFirst({ where: { email: `${name}@museum.demo.test`, status: 'ACTIVE', deletedAt: null } });
    if (!user) throw new Error('Hãy chạy db:seed và db:seed:demo trước.');
    users[name] = user.id;
  }
  await replace(users);
  console.log(`Xong: đã thay ảnh cho ${code}.`);
}

try { await main(); } finally { await prisma.$disconnect(); }
