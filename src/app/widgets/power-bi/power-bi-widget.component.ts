import { AfterViewInit, Component, ElementRef, Input, OnDestroy, ViewChild } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import * as pbi from 'powerbi-client';
import { PowerBiWidgetConfig } from '../../core/models/shell-config';

@Component({
  selector: 'app-power-bi-widget',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './power-bi-widget.component.html',
  styleUrl: './power-bi-widget.component.css',
})
export class PowerBiWidgetComponent implements AfterViewInit, OnDestroy {
  @Input({ required: true }) config!: PowerBiWidgetConfig;
  @ViewChild('reportHost') reportHost?: ElementRef<HTMLDivElement>;
  private powerbi?: pbi.service.Service;

  ngAfterViewInit(): void {
    const config = this.config;
    if (!config.accessToken || !this.reportHost) return;

    this.powerbi = new pbi.service.Service(
      pbi.factories.hpmFactory,
      pbi.factories.wpmpFactory,
      pbi.factories.routerFactory,
    );
    this.powerbi.embed(this.reportHost.nativeElement, {
      type: 'report',
      id: config.reportId,
      embedUrl: config.embedUrl,
      accessToken: config.accessToken,
      tokenType: pbi.models.TokenType.Embed,
      settings: {
        panes: {
          filters: { visible: false },
          pageNavigation: { visible: true },
        },
      },
    });
  }

  ngOnDestroy(): void {
    if (this.powerbi && this.reportHost) this.powerbi.reset(this.reportHost.nativeElement);
  }
}
