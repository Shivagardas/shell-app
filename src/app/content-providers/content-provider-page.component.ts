import { AsyncPipe } from '@angular/common';
import { Component, inject } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { LayoutComponent } from '../layout/layout.component';
import { CpbConfigService } from '../service/cpb-config.service';

@Component({
  selector: 'app-content-provider-page',
  standalone: true,
  imports: [AsyncPipe, LayoutComponent, LucideAngularModule],
  templateUrl: './content-provider-page.component.html',
  styleUrl: './content-provider-page.component.css',
})
export class ContentProviderPageComponent {
  readonly config = inject(CpbConfigService);
  readonly viewModel$ = this.config.viewModel$;
}
