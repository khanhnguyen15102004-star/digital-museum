import { useEffect, useState } from 'react';

import { getArtifacts } from '../api/artifacts';
import type { Artifact } from '../api/types';

// Chỉ lấy hiện vật đã xuất bản từ CMS, tải lại mỗi 60 giây.
export function usePublishedArtifacts() {
  const [data, setData] = useState<Artifact[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const items = await getArtifacts();
        if (active) {
          setData(items);
          setError('');
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Không tải được danh sách hiện vật');
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    const timer = setInterval(load, 60_000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  return { data, loading, error };
}
