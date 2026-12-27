import { reconcilePublished } from '../src/sync/reconcile';
describe('reconcilePublished', () => {
  it('marks new CMS items for upsert and unpublished index items for removal', () => {
    const cms = [{ artifactId: 'A', title: 'A' }, { artifactId: 'B', title: 'B' }] as any;
    const indexed = [{ artifactId: 'A', locale: 'vi', publicationId: 'p1', hash: 'h' }, { artifactId: 'C', locale: 'vi', publicationId: 'p2', hash: 'h' }];
    const plan = reconcilePublished(cms, indexed);
    expect(plan.upsert.map(x => x.artifactId)).toEqual(['B']);
    expect(plan.removeIds).toEqual(['C']);
  });
});