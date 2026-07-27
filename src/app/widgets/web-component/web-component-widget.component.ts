import {
  AfterViewInit,
  Component,
  ElementRef,
  Input,
  OnDestroy,
  viewChild,
} from '@angular/core';
import { WebComponentWidgetConfig } from '../../core/models/shell-config';

@Component({
  selector: 'app-web-component-widget',
  standalone: true,
  templateUrl: './web-component-widget.component.html',
  styleUrl: './web-component-widget.component.css',
})
export class WebComponentWidgetComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) config!: WebComponentWidgetConfig;
  readonly host = viewChild.required<ElementRef<HTMLElement>>('host');
  state: 'loading' | 'loaded' | 'error' = 'loading';
  errorMessage = '';
  private element?: HTMLElement;

  async ngAfterViewInit(): Promise<void> {
    try {
      if (!/^[a-z][a-z0-9]*-[a-z0-9-]+$/.test(this.config.tagName)) {
        throw new Error('Web Component tag names must contain a hyphen.');
      }
      await this.loadScript(new URL(this.config.scriptUrl, document.baseURI).toString());
      await customElements.whenDefined(this.config.tagName);
      this.element = document.createElement(this.config.tagName);
      Object.assign(this.element, this.config.properties ?? {});
      this.host().nativeElement.replaceChildren(this.element);
      this.state = 'loaded';
    } catch (error) {
      this.state = 'error';
      this.errorMessage =
        error instanceof Error ? error.message : 'The Web Component could not be loaded.';
    }
  }

  ngOnDestroy(): void {
    this.element?.remove();
  }

  private loadScript(url: string): Promise<void> {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-web-component="${url}"]`);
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
      script.type = 'module';
      script.src = url;
      script.dataset['webComponent'] = url;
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
