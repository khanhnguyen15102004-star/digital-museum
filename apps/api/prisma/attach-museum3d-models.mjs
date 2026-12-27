// Gắn file <mã hiện vật>.glb vào hiện vật đã xuất bản (tạo phiên bản mới rồi xuất bản, dữ liệu mẫu).
// Chạy trong container api: node attach-museum3d-models.mjs <thư mục chứa .glb>
import { PrismaClient } from '@prisma/client';
import { Client } from 'minio';
import { createHash, randomUUID } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { validateResource } from '../dist/content/resource-validation.js';

const folder = process.argv[2] ?? '/tmp/models3d';
const prisma = new PrismaClient();
const storage = new Client({
  endPoint: process.env.MINIO_ENDPOINT ?? 'localhost',
  port: Number(process.env.MINIO_PORT ?? 9000),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});
const bucket = process.env.MINIO_BUCKET ?? 'museum-assets';
const note = 'Gắn mô hình 3D phục dựng (dữ liệu mẫu).';

async function attach(file, users) {
  const code = file.replace(/\.glb$/i, '').toUpperCase();
  const artifact = await prisma.artifact.findUnique({ where: { accessionNumber: code }, select: { id: true, deletedAt: true } });
  if (!artifact || artifact.deletedAt) return `không có hiện vật mã ${code}`;
  const current = await prisma.publication.findFirst({
    where: { artifactId: artifact.id, locale: 'vi', status: 'PUBLISHED' },
    include: { revision: { include: { media: { include: { media: true } } } } },
  });
  if (!current) return 'hiện vật chưa xuất bản';
  const old = current.revision;
  if (old.media.some((item) => item.media.kind === 'MODEL')) return 'đã có mô hình 3D';

  const source = await readFile(join(folder, file));
  const checksum = createHash('sha256').update(source).digest('hex');
  const model = await validateResource(source, { size: BigInt(source.length), checksum, mime: 'model/gltf-binary' });

  const mediaId = randomUUID();
  const objectKey = `museum3d/${artifact.id}/${mediaId}.glb`;
  const label = `Mô hình phục dựng 3D: ${old.publicName}`;
  await storage.putObject(bucket, objectKey, model.bytes, model.bytes.length, { 'Content-Type': model.mime });
  try {
    await prisma.$transaction(async (tx) => {
      await tx.mediaFile.create({ data: { id: mediaId, artifactId: artifact.id, uploadedBy: users.editor, objectKey, originalName: file,
        declaredMime: model.mime, detectedMime: model.mime, byteSize: BigInt(model.bytes.length), checksumSha256: checksum, status: 'READY', kind: 'MODEL',
        title: label, credit: 'Mô hình phục dựng, không phải bản quét hiện vật gốc', license: 'Chưa xác định quyền sử dụng', finalizedAt: new Date() } });
      const last = await tx.artifactRevision.aggregate({ where: { artifactId: artifact.id, locale: 'vi' }, _max: { revisionNumber: true } });
      // Gỡ bản đang xuất bản trước, giống luồng publish của CMS.
      await tx.artifactRevision.update({ where: { id: old.id }, data: { status: 'SUPERSEDED', version: { increment: 1 } } });
      await tx.workflowEvent.create({ data: { revisionId: old.id, fromStatus: 'PUBLISHED', toStatus: 'SUPERSEDED', actorId: users.publisher, reason: note } });
      await tx.publication.update({ where: { id: current.id }, data: { status: 'UNPUBLISHED', unpublishedAt: new Date(), unpublishReason: 'Superseded' } });
      const media = old.media.map(({ mediaId: id, caption, altText, displayOrder }) => ({ mediaId: id, caption, altText, displayOrder }));
      media.push({ mediaId, caption: label, altText: label, displayOrder: Math.max(-1, ...media.map((item) => item.displayOrder)) + 1 });
      const revision = await tx.artifactRevision.create({ data: { artifactId: artifact.id, locale: 'vi', revisionNumber: (last._max.revisionNumber ?? 0) + 1,
        title: old.title, publicName: old.publicName, descriptionText: old.descriptionText, artifactType: old.artifactType, metadata: old.metadata,
        createdBy: users.editor, status: 'PUBLISHED', version: 4, media: { create: media } } });
      const stages = [['DRAFT', users.editor], ['PENDING', users.editor], ['APPROVED', users.reviewer], ['PUBLISHED', users.publisher]];
      for (const [step, [status, actorId]] of stages.entries()) {
        await tx.workflowEvent.create({ data: { revisionId: revision.id, fromStatus: stages[step - 1]?.[0] ?? null, toStatus: status, actorId, reason: note } });
      }
      await tx.publication.create({ data: { artifactId: artifact.id, revisionId: revision.id, locale: 'vi', publishedBy: users.publisher } });
      await tx.auditEvent.create({ data: { actorType: 'SYSTEM', action: 'MUSEUM3D_MODEL_ATTACHED', resourceType: 'ARTIFACT', resourceId: artifact.id, redactedChanges: { code } } });
    });
  } catch (error) {
    await storage.removeObject(bucket, objectKey).catch(() => {});
    throw error;
  }
  return null;
}

async function main() {
  const users = {};
  for (const name of ['editor', 'reviewer', 'publisher']) {
    const user = await prisma.user.findFirst({ where: { email: `${name}@museum.demo.test`, status: 'ACTIVE', deletedAt: null } });
    if (!user) throw new Error('Hãy chạy db:seed và db:seed:demo trước.');
    users[name] = user.id;
  }
  const files = (await readdir(folder)).filter((name) => /\.glb$/i.test(name)).sort();
  let done = 0;
  const failed = [];
  for (const file of files) {
    try {
      const skipped = await attach(file, users);
      if (skipped) console.log(`Bỏ qua ${file}: ${skipped}`);
      else { done++; console.log(`Đã gắn ${file}`); }
    } catch (error) {
      failed.push(file);
      console.error(`Lỗi ${file}: ${error.message}`);
    }
  }
  console.log(`Xong: gắn ${done}/${files.length} mô hình, lỗi ${failed.length}.`);
  if (failed.length) process.exitCode = 1;
}

try { await main(); } finally { await prisma.$disconnect(); }
