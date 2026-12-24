import { Component, ElementRef, HostListener, Input, output, signal, viewChild } from '@angular/core';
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

  readonly searchDialog = viewChild.required<ElementRef<HTMLDialogElement>>('searchDialog');
  readonly query = signal('');

  get destinations(): MenuItem[] {
    const term = this.query().trim().toLowerCase();
    return this.model.menu.flatMap(item => item.children?.length ? item.children : [item])
      .filter(item => (item.label + ' ' + item.path).toLowerCase().includes(term));
  }

  @HostListener('document:keydown', ['$event'])
  handleShortcut(event: KeyboardEvent): void {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      if (!this.searchDialog().nativeElement.open) this.openSearch();
    }
  }

  openSearch(): void {
    this.sidebarOpen.set(false);
    this.query.set('');
    this.searchDialog().nativeElement.showModal();
  }

  openDestination(item?: MenuItem): void {
    if (!item) return;
    this.searchDialog().nativeElement.close();
    this.navigate.emit(item.path);
  }

  addApplication(): void {
    const menuId = this.model.page.path.split('/').filter(Boolean).at(-1) ?? '';
    this.navigate.emit(`/menu/admin?mode=application&target=${encodeURIComponent(menuId)}`);
  }
}
