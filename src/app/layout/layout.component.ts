import { Component, Input, output, signal } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { ShellAssistantComponent } from '../assistant/shell-assistant.component';
import { MenuItem, ResolvedPage, ShellSettings } from '../core/models/shell-config';
import { MenuComponent } from '../menu/menu.component';
import { WidgetHostComponent } from '../widgets/widget-host.component';

export interface LayoutViewModel {
  config: ShellSettings;
  menu: MenuItem[];
  page: ResolvedPage;
  activePath: string;
}

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [LucideAngularModule, MenuComponent, WidgetHostComponent, ShellAssistantComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.css',
})
export class LayoutComponent {
  @Input({ required: true }) model!: LayoutViewModel;
  readonly navigate = output<string>();
  readonly sidebarOpen = signal(false);

  addApplication(): void {
    const menuId = this.model.page.path.split('/').filter(Boolean).at(-1) ?? '';
    this.navigate.emit(`/menu/admin?mode=application&target=${encodeURIComponent(menuId)}`);
  }
}
