import { useEffect, useState } from 'react';

import { getArtifact } from '../api/artifacts';

import type { ArtifactDetail } from '../api/types';

export function useArtifactDetail(
  artifactId: string | null
) {
  const [data, setData] =
    useState<ArtifactDetail | null>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    setData(null);
    setError('');

    if (!artifactId) {
      setLoading(false);
      return;
    }

    setLoading(true);

    getArtifact(artifactId)
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : 'Không tải được chi tiết'
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [artifactId]);

  return {
    data,
    loading,
    error
  };
}