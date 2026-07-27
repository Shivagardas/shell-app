import { Component, Input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LucideAngularModule } from 'lucide-angular';
import { MenuItem } from '../core/models/shell-config';

interface AssistantMessage {
  role: 'assistant' | 'user';
  text: string;
}

@Component({
  selector: 'app-shell-assistant',
  standalone: true,
  imports: [FormsModule, LucideAngularModule],
  templateUrl: './shell-assistant.component.html',
  styleUrl: './shell-assistant.component.css',
})
export class ShellAssistantComponent {
  @Input({ required: true }) menus: MenuItem[] = [];
  readonly navigate = output<string>();
  readonly open = signal(false);
  readonly messages = signal<AssistantMessage[]>([
    {
      role: 'assistant',
      text: 'I can explain the shell, open pages, and prepare menu or application changes in Admin.',
    },
  ]);
  command = '';

  submit(): void {
    const command = this.command.trim();
    if (!command) return;
    this.command = '';
    this.messages.update((messages) => [...messages, { role: 'user', text: command }]);
    this.respond(command);
  }

  use(command: string): void {
    this.command = command;
    this.submit();
  }

  private respond(command: string): void {
    const normalized = command.toLowerCase().replace(/\s+/g, ' ').trim();

    if (
      normalized.includes('what does this app') ||
      normalized.includes('what can this app') ||
      normalized === 'help'
    ) {
      this.reply(
        'This parent shell builds pages from menu, layout, and application records. One page can mix Angular Webpack MFEs, React-style mount apps, Web Components, iframes, Power BI, HTML, and native components.',
      );
      return;
    }

    if (normalized === 'list menus' || normalized === 'show menus') {
      this.reply(`Available menus: ${this.flattenMenus().map((menu) => menu.label).join(', ')}.`);
      return;
    }

    const addApplication = normalized.match(/^(?:add|create) application(?: to)? (.+)$/);
    if (addApplication) {
      const menu = this.findMenu(addApplication[1]);
      if (!menu) return this.unknownMenu(addApplication[1]);
      this.reply(`Opening a new application form for ${menu.label}. Review the renderer settings, then save.`);
      this.navigate.emit(`/menu/admin?mode=application&target=${encodeURIComponent(menu.id)}`);
      return;
    }

    const editApplication = normalized.match(/^(?:edit|delete) application (.+)$/);
    if (editApplication) {
      const id = editApplication[1].trim();
      this.reply(`Opening ${id} in Admin. You can review, edit, or delete it there.`);
      this.navigate.emit(`/menu/admin?mode=application&editApplication=${encodeURIComponent(id)}`);
      return;
    }

    const editMenu = normalized.match(/^(?:edit|rename|delete) menu (.+)$/);
    if (editMenu) {
      const menu = this.findMenu(editMenu[1]);
      if (!menu) return this.unknownMenu(editMenu[1]);
      this.reply(`Opening ${menu.label} in Admin. Changes and deletion remain reviewable before they are applied.`);
      this.navigate.emit(`/menu/admin?mode=menu&editMenu=${encodeURIComponent(menu.id)}`);
      return;
    }

    const createMenu = normalized.match(/^(?:add|create) menu (.+)$/);
    if (createMenu) {
      const label = createMenu[1].trim();
      const id = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      this.reply(`Preparing a new ${label} menu and page layout in Admin.`);
      this.navigate.emit(
        `/menu/admin?mode=menu&newMenu=${encodeURIComponent(id)}&label=${encodeURIComponent(label)}`,
      );
      return;
    }

    const openPage = normalized.match(/^(?:open|go to|show) (?:page )?(.+)$/);
    if (openPage) {
      const menu = this.findMenu(openPage[1]);
      if (!menu) return this.unknownMenu(openPage[1]);
      this.reply(`Opening ${menu.label}.`);
      this.navigate.emit(menu.path);
      return;
    }

    this.reply(
      'Try “what can this app do”, “list menus”, “edit menu Component lab”, “create menu Risk center”, or “add application to Banking”.',
    );
  }

  private flattenMenus(): MenuItem[] {
    return this.menus.flatMap((menu) => [menu, ...(menu.children ?? [])]);
  }

  private findMenu(value: string): MenuItem | undefined {
    const query = value.trim().toLowerCase();
    return this.flattenMenus().find(
      (menu) => menu.id.toLowerCase() === query || menu.label.toLowerCase() === query,
    );
  }

  private unknownMenu(value: string): void {
    this.reply(`I could not find “${value.trim()}”. Use “list menus” to see valid names.`);
  }

  private reply(text: string): void {
    this.messages.update((messages) => [...messages, { role: 'assistant', text }]);
  }
}
