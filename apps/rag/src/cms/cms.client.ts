import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { CmsArtifact, CmsArtifactDetail, CmsEnvelope } from './cms.types';

@Injectable()
export class CmsClient {
  private readonly logger = new Logger(CmsClient.name);
  constructor(private readonly config: ConfigService) {}
  private get base() { return this.config.get<string>('CMS_BASE_URL')!.replace(/\/$/, ''); }
  private get publicPath() { return this.config.get<string>('CMS_PUBLIC_PATH', '/public'); }
  private get locale() { return this.config.get<string>('CMS_LOCALE', 'vi'); }
  private get channel() { return this.config.get<string>('CMS_CHANNEL', 'index'); }

  async listArtifacts(): Promise<CmsArtifact[]> {
    const url = `${this.base}${this.publicPath}/artifacts?locale=${encodeURIComponent(this.locale)}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error(`CMS list failed: ${response.status}`);
    const body = await response.json() as CmsEnvelope<CmsArtifact[]>;
    return Array.isArray(body.data) ? body.data : [];
  }
  async getArtifact(id: string): Promise<CmsArtifactDetail | null> {
    const url = `${this.base}${this.publicPath}/artifacts/${encodeURIComponent(id)}?locale=${encodeURIComponent(this.locale)}&channel=${this.channel}`;
    const response = await fetch(url);
    if (response.status === 404) return null;
    if (!response.ok) throw new Error(`CMS detail failed: ${response.status}`);
    const body = await response.json() as CmsEnvelope<CmsArtifactDetail>;
    return body.data ?? null;
  }
}