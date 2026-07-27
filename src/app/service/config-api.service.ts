import { Injectable } from '@angular/core';
import { Observable, delay, of } from 'rxjs';
import { LAYOUT_CONFIGS, SHELL_SETTINGS } from '../config/layout.config';
import { MENU_CONFIGS } from '../config/menu.config';
import { WIDGET_CONFIGS } from '../config/widgets.config';
import { LayoutConfig, MenuConfig, ShellSettings, WidgetConfig } from '../core/models/shell-config';

@Injectable({ providedIn: 'root' })
export class ConfigApiService {
  getMenuItems(): Observable<MenuConfig[]> {
    return of(MENU_CONFIGS).pipe(delay(160));
  }

  getWidgets(): Observable<WidgetConfig[]> {
    return of(WIDGET_CONFIGS).pipe(delay(220));
  }

  getLayouts(): Observable<LayoutConfig[]> {
    return of(LAYOUT_CONFIGS).pipe(delay(190));
  }

  getUserSettings(): Observable<ShellSettings> {
    return of(SHELL_SETTINGS).pipe(delay(120));
  }
}
