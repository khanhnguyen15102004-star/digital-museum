import { chunkText } from '../src/ingest/chunker';
describe('chunkText', () => {
  it('returns no chunks for empty input', () => expect(chunkText('  ')).toEqual([]));
  it('splits long text into bounded overlapping chunks', () => {
    const text = 'word '.repeat(500);
    const chunks = chunkText(text, 100, 20);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every(chunk => chunk.length <= 100)).toBe(true);
  });
  it('rejects invalid overlap', () => expect(() => chunkText('abc', 10, 10)).toThrow());
});