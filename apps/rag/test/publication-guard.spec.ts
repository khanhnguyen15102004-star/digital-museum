import { PublicationGuard } from '../src/chat/publication-guard';
describe('PublicationGuard', () => {
  it('removes content that is no longer published in CMS', async () => {
    const cms = { listArtifacts: jest.fn().mockResolvedValue([{ artifactId: 'live' }]) };
    const guard = new PublicationGuard(cms as any);
    const result = await guard.filterPublished([{ artifactId: 'live' }, { artifactId: 'removed' }]);
    expect(result).toEqual([{ artifactId: 'live' }]);
  });
});