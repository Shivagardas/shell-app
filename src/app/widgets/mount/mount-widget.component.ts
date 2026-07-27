import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  viewChild,
} from '@angular/core';
import { MountWidgetConfig } from '../../core/models/shell-config';

type MountCleanup = void | (() => void) | { unmount: () => void };
interface MountContract {
  mount: (container: HTMLElement, properties: Record<string, unknown>) => MountCleanup;
}

@Component({
  selector: 'app-mount-widget',
  standalone: true,
  templateUrl: './mount-widget.component.html',
  styleUrl: './mount-widget.component.css',
})
export class MountWidgetComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) config!: MountWidgetConfig;
  readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  state: 'loading' | 'loaded' | 'error' = 'loading';
  errorMessage = '';
  private cleanup?: () => void;

  async ngAfterViewInit(): Promise<void> {
    try {
      await this.loadScript(new URL(this.config.scriptUrl, document.baseURI).toString());
      const contract = (window as unknown as Record<string, unknown>)[
        this.config.globalName
      ] as MountContract | undefined;
      if (!contract || typeof contract.mount !== 'function') {
        throw new Error(`Global mount contract "${this.config.globalName}" was not found.`);
      }
      const result = contract.mount(this.host().nativeElement, this.config.properties ?? {});
      this.cleanup =
        typeof result === 'function'
          ? result
          : result && typeof result.unmount === 'function'
            ? () => result.unmount()
            : undefined;
      this.state = 'loaded';
    } catch (error) {
      this.state = 'error';
      this.errorMessage =
        error instanceof Error ? error.message : 'The mounted application could not load.';
    }
  }

  ngOnDestroy(): void {
    this.cleanup?.();
    this.host().nativeElement.replaceChildren();
  }

  private loadScript(url: string): Promise<void> {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-mount-app="${url}"]`);
    if (existing?.dataset['loaded'] === 'true') return Promise.resolve();
    if (existing) {
      return new Promise((resolve, reject) => {
        existing.addEventListener('load', () => resolve(), { once: true });
        existing.addEventListener('error', () => reject(new Error(`Unable to load ${url}`)), {
          once: true,
        });
      });
    }
    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = url;
      script.dataset['mountApp'] = url;
      script.addEventListener(
        'load',
        () => {
          script.dataset['loaded'] = 'true';
          resolve();
        },
        { once: true },
      );
      script.addEventListener('error', () => reject(new Error(`Unable to load ${url}`)), {
        once: true,
      });
      document.head.appendChild(script);
    });
  }
}
