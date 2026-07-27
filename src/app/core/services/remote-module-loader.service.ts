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
  }
}

declare const __webpack_init_sharing__:
  | ((scope: string) => Promise<void>)
  | undefined;
declare const __webpack_share_scopes__:
  | { default?: unknown }
  | undefined;

@Injectable({ providedIn: 'root' })
export class RemoteModuleLoaderService {
  private readonly loadedContainers = new Map<string, Promise<WebpackContainer>>();
  private readonly initializedContainers = new WeakSet<WebpackContainer>();

  async load(config: MfeWidgetConfig): Promise<Record<string, unknown>> {
    const container = await this.loadContainer(config.remoteEntry);
    if (!this.initializedContainers.has(container)) {
      const initializeSharing =
        typeof __webpack_init_sharing__ === 'function'
          ? __webpack_init_sharing__
          : window.__webpack_init_sharing__;
      if (initializeSharing) {
        await initializeSharing('default');
      }
      const shareScope =
        typeof __webpack_share_scopes__ !== 'undefined'
          ? __webpack_share_scopes__.default
          : window.__webpack_share_scopes__?.default;
      await container.init(shareScope ?? {});
      this.initializedContainers.add(container);
    }
    const factory = await container.get(config.exposedModule);
    return factory();
  }

  private loadContainer(configuredUrl: string): Promise<WebpackContainer> {
    const url = this.resolveRemoteEntry(configuredUrl);
    const existing = this.loadedContainers.get(url);
    if (existing) return existing;

    const request = import(
      /* webpackIgnore: true */
      /* @vite-ignore */
      url
    ) as Promise<WebpackContainer>;
    this.loadedContainers.set(url, request);
    return request;
  }

  private resolveRemoteEntry(url: string): string {
    const isPublishedDemo =
      window.location.hostname.endsWith('github.io') &&
      /^https?:\/\/localhost:\d+\//.test(url);
    return isPublishedDemo
      ? new URL('mfe/remoteEntry.js', document.baseURI).toString()
      : url;
  }
}
