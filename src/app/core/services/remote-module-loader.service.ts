import { Injectable } from '@angular/core';
import { MfeWidgetConfig } from '../models/shell-config';

type WebpackContainer = {
  init(shareScope: unknown): Promise<void>;
  get(module: string): Promise<() => Record<string, unknown>>;
};

declare global {
  interface Window {
    __webpack_share_scopes__?: { default?: unknown };
    __webpack_init_sharing__?: (scope: string) => Promise<void>;
    [key: string]: unknown;
  }
}

@Injectable({ providedIn: 'root' })
export class RemoteModuleLoaderService {
  private readonly loadedScripts = new Map<string, Promise<void>>();

  async load(config: MfeWidgetConfig): Promise<Record<string, unknown>> {
    await this.loadScript(config.remoteEntry);
    const container = window[config.remoteName] as WebpackContainer | undefined;
    if (!container) {
      throw new Error(`Webpack container "${config.remoteName}" was not found.`);
    }
    if (window.__webpack_init_sharing__) {
      await window.__webpack_init_sharing__('default');
      await container.init(window.__webpack_share_scopes__?.default ?? {});
    }
    const factory = await container.get(config.exposedModule);
    return factory();
  }

  private loadScript(url: string): Promise<void> {
    const existing = this.loadedScripts.get(url);
    if (existing) return existing;

    const request = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.type = 'text/javascript';
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => reject(new Error(`Unable to load remote entry ${url}.`));
      document.head.appendChild(script);
    });
    this.loadedScripts.set(url, request);
    return request;
  }
}
