import { BadRequestException, NotFoundException } from '@nestjs/common';
import { ContentService } from './content.service.js';
import { PublicContentController } from './public-content.controller.js';

const id = '00000000-0000-4000-8000-000000000002';
function setup(rows: unknown[]) {
  const prisma = {
    $queryRaw: vi.fn().mockResolvedValueOnce(rows).mockResolvedValue([]),
    publicVisit: { create: vi.fn() },
  };
  return { controller: new PublicContentController(new ContentService(prisma as never, {} as never)), prisma };
}
const row = { artifactId: id, publicationId: id, publishedAt: new Date(0), revisionId: id };

describe('public content for indexing', () => {
  it('reads detail without counting a visit on the index channel', async () => {
    const { controller, prisma } = setup([row]);
    await expect(controller.detail(id, 'vi', 'index')).resolves.toMatchObject({ publicationId: id, publishedAt: new Date(0) });
    expect(prisma.publicVisit.create).not.toHaveBeenCalled();
  });
  it.each([[undefined, 'VIEW'], ['display', 'DISPLAY']])('still counts a visit for channel %s', async (channel, kind) => {
    const { controller, prisma } = setup([row]);
    await controller.detail(id, 'vi', channel as never);
    expect(prisma.publicVisit.create).toHaveBeenCalledWith({ data: { artifactId: id, kind } });
  });
  it('returns not found for unpublished content on the index channel', async () => {
    const { controller } = setup([]);
    await expect(controller.detail(id, 'vi', 'index')).rejects.toThrow(NotFoundException);
  });
  it('passes the offset to the query', async () => {
    const { controller, prisma } = setup([]);
    await controller.search({ offset: '200' });
    expect(prisma.$queryRaw.mock.calls[0].at(-1)).toBe(200);
  });
  it.each(['-1', '1.5', 'abc'])('rejects offset %s', (offset) => {
    const { controller } = setup([]);
    expect(() => controller.search({ offset })).toThrow(BadRequestException);
  });
});