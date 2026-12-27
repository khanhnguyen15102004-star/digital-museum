
import { api } from './client';

import type {
  Artifact,
  ArtifactDetail,
  ApiEnvelope
} from './types';

/**
 * Lấy danh sách hiện vật đã được CMS công bố.
 */
export async function getArtifacts(
  offset = 0,
  locale = 'vi'
): Promise<Artifact[]> {
  // CMS không hỗ trợ tham số offset.
  // Giữ offset trong signature để không ảnh hưởng code đang gọi hàm.
  void offset;

  const response = await api<ApiEnvelope<Artifact[]>>(
    `/api/public/artifacts?locale=${encodeURIComponent(locale)}`
  );

  return response.data;
}

/**
 * Lấy thông tin chi tiết hiện vật theo ID.
 */
export async function getArtifact(
  id: string,
  locale = 'vi'
): Promise<ArtifactDetail> {
  const response = await api<ApiEnvelope<ArtifactDetail>>(
    `/api/public/artifacts/${encodeURIComponent(id)}?locale=${encodeURIComponent(locale)}&channel=index`
  );

  return response.data;
}
