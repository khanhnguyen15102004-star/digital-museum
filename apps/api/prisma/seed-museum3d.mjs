// Nạp apps/museum/public/artifacts.json vào CMS và xuất bản (dữ liệu mẫu).
// Chạy trong container api: node seed-museum3d.mjs <thư mục public của museum>
import { PrismaClient } from '@prisma/client';
import { Client } from 'minio';
import { createHash, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { basename, join } from 'node:path';
import sharp from 'sharp';
import { validateResource } from '../dist/content/resource-validation.js';

const folder = process.argv[2] ?? '/tmp/museum3d';
const prisma = new PrismaClient();
const storage = new Client({
  endPoint: process.env.MINIO_ENDPOINT ?? 'localhost',
  port: Number(process.env.MINIO_PORT ?? 9000),
  useSSL: false,
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});
const bucket = process.env.MINIO_BUCKET ?? 'museum-assets';

const zoneInfo = {
  'khang-chien-chong-phap': { prefix: 'FR', period: 'Kháng chiến chống Pháp', from: 1946, to: 1954 },
  'khang-chien-chong-my': { prefix: 'US', period: 'Kháng chiến chống Mỹ', from: 1959, to: 1975 },
};
const typeNames = { DOCUMENT: 'Tư liệu', MAP: 'Bản đồ', OBJECT: 'Hiện vật', MODEL: 'Mô hình', IMAGE: 'Ảnh tư liệu' };

async function readRecords() {
  // File gốc dùng dấu "\" trong đường dẫn nên không phải JSON hợp lệ: đổi thành "/".
  const text = (await readFile(join(folder, 'artifacts.json'), 'utf8')).replace(/^\uFEFF/, '').replaceAll('\\', '/');
  return JSON.parse(text).zones.flatMap((zone) => {
    const info = zoneInfo[zone.id];
    if (!info) throw new Error(`Không nhận ra khu: ${zone.id}`);
    return zone.artifacts.map((item) => {
      const image = item.cover_image ?? item.ccover_image; // file gốc gõ nhầm ở 2 mục
      if (!item.name || !item.description || !image) throw new Error(`Thiếu tên, mô tả hoặc ảnh: ${zone.id} #${item.stt}`);
      return { ...info, code: `VN-3DM-${info.prefix}-${String(item.stt).padStart(2, '0')}`, name: item.name, description: item.description, type: typeNames[item.type] ?? item.type, image: basename(image) };
    });
  });
}

async function prepareImage(record) {
  // CMS chỉ nhận JPG/PNG, nên chuyển mọi ảnh (kể cả WebP) sang JPG.
  const source = await readFile(join(folder, 'artifacts', record.image));
  const jpeg = await sharp(source).rotate().resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true }).flatten({ background: '#ffffff' }).jpeg({ quality: 88 }).toBuffer();
  const checksum = createHash('sha256').update(jpeg).digest('hex');
  return validateResource(jpeg, { size: BigInt(jpeg.length), checksum, mime: 'image/jpeg' });
}

async function main() {
  const find = (email) => prisma.user.findFirst({ where: { email, status: 'ACTIVE', deletedAt: null } });
  const [editor, reviewer, publisher] = await Promise.all(['editor', 'reviewer', 'publisher'].map((name) => find(`${name}@museum.demo.test`)));
  if (!editor || !reviewer || !publisher) throw new Error('Hãy chạy db:seed và db:seed:demo trước.');

  const records = await readRecords();
  // Đọc và kiểm tra hết ảnh trước khi ghi bất cứ thứ gì.
  const images = [];
  for (const record of records) images.push(await prepareImage(record));
  if (!await storage.bucketExists(bucket)) await storage.makeBucket(bucket);

  let created = 0;
  for (const [index, record] of records.entries()) {
    if (await prisma.artifact.findUnique({ where: { accessionNumber: record.code }, select: { id: true } })) continue;
    const artifactId = randomUUID();
    const mediaId = randomUUID();
    const image = images[index];
    const objectKey = `museum3d/${artifactId}/${mediaId}.jpg`;
    const metadata = { artifactType: record.type, period: record.period, yearFrom: record.from, yearTo: record.to };
    const note = 'Dữ liệu mẫu, chưa đối chiếu nguồn ảnh và niên đại.';
    await storage.putObject(bucket, objectKey, image.bytes, image.bytes.length, { 'Content-Type': image.mime });
    try {
      await prisma.$transaction(async (tx) => {
        await tx.artifact.create({ data: { id: artifactId, accessionNumber: record.code, createdBy: editor.id, assignedTo: editor.id, metadata,
          translations: { create: [{ locale: 'vi', title: record.name, descriptionText: record.description, descriptionRich: { type: 'doc', content: [] } }] } } });
        await tx.mediaFile.create({ data: { id: mediaId, artifactId, uploadedBy: editor.id, objectKey, originalName: record.image, declaredMime: image.mime, detectedMime: image.mime,
          byteSize: BigInt(image.bytes.length), checksumSha256: createHash('sha256').update(image.bytes).digest('hex'), status: 'READY', kind: 'IMAGE', title: record.name,
          credit: 'Chưa xác định nguồn', license: 'Chưa xác định quyền sử dụng', finalizedAt: new Date() } });
        const revision = await tx.artifactRevision.create({ data: { artifactId, locale: 'vi', revisionNumber: 1, title: record.name, publicName: record.name,
          descriptionText: record.description, artifactType: record.type, metadata, createdBy: editor.id, status: 'PUBLISHED', version: 4,
          media: { create: [{ mediaId, displayOrder: 0, caption: record.name, altText: record.name }] } } });
        const stages = [['DRAFT', editor.id], ['PENDING', editor.id], ['APPROVED', reviewer.id], ['PUBLISHED', publisher.id]];
        for (const [step, [status, actorId]] of stages.entries()) {
          await tx.workflowEvent.create({ data: { revisionId: revision.id, fromStatus: stages[step - 1]?.[0] ?? null, toStatus: status, actorId, reason: note } });
        }
        await tx.publication.create({ data: { artifactId, revisionId: revision.id, locale: 'vi', publishedBy: publisher.id } });
        await tx.auditEvent.create({ data: { actorType: 'SYSTEM', action: 'MUSEUM3D_SEED_CREATED', resourceType: 'ARTIFACT', resourceId: artifactId, redactedChanges: { code: record.code } } });
      });
    } catch (error) {
      await storage.removeObject(bucket, objectKey).catch(() => {});
      throw error;
    }
    created++;
    console.log(`Đã xuất bản ${record.code}: ${record.name}`);
  }
  console.log(`Xong: tạo mới ${created}, bỏ qua ${records.length - created} hiện vật đã có.`);
}

try { await main(); } finally { await prisma.$disconnect(); }
