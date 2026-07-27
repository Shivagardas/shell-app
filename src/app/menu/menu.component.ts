import { Component, Input, output } from '@angular/core';
import { LucideAngularModule } from 'lucide-angular';
import { MenuItem } from '../core/models/shell-config';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [LucideAngularModule],
  templateUrl: './menu.component.html',
  styleUrl: './menu.component.css',
})
export class MenuComponent {
  @Input({ required: true }) items: MenuItem[] = [];
  @Input({ required: true }) activePath = '';
  readonly navigate = output<string>();
  readonly expanded = new Set<string>(['analytics', 'operations']);

  isActive(item: MenuItem): boolean {
    return this.activePath === item.path;
  }

  hasActiveChild(item: MenuItem): boolean {
    return item.children?.some((child) => this.activePath === child.path) ?? false;
  }

  select(item: MenuItem): void {
    if (item.children?.length) {
      this.toggle(item.id);
      return;
    }
    this.navigate.emit(item.path);
  }

  toggle(id: string): void {
    this.expanded.has(id) ? this.expanded.delete(id) : this.expanded.add(id);
  }
}
