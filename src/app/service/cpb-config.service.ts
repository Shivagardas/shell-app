import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import {
  BehaviorSubject,
  Observable,
  combineLatest,
  filter,
  forkJoin,
  map,
  shareReplay,
  tap,
} from 'rxjs';
import {
  LayoutConfig,
  MenuConfig,
  MenuItem,
  ResolvedPage,
  RouteConfig,
  ShellSettings,
  ShellViewModel,
  WidgetConfig,
} from '../core/models/shell-config';
import { ConfigApiService } from './config-api.service';

@Injectable({ providedIn: 'root' })
export class CpbConfigService {
  private readonly api = inject(ConfigApiService);
  private readonly router = inject(Router);
  private loadRequest$?: Observable<void>;

  readonly menuConfigs = new BehaviorSubject<MenuConfig[]>([]);
  readonly widgetConfigs = new BehaviorSubject<WidgetConfig[]>([]);
  readonly layoutConfigs = new BehaviorSubject<LayoutConfig[]>([]);
  readonly userSettings = new BehaviorSubject<ShellSettings | null>(null);
  readonly activeMenuId = new BehaviorSubject<string>('overview');
  readonly activePath = new BehaviorSubject<string>('/menu/overview');

  readonly navigation$: Observable<MenuItem[]> = this.menuConfigs.pipe(
    map((menus) => this.buildMenuTree(menus)),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  readonly routes$: Observable<RouteConfig[]> = combineLatest([
    this.menuConfigs,
    this.layoutConfigs,
  ]).pipe(
    map(([menus, layouts]) =>
      menus.map((menu) => ({
        path: this.menuPath(menu),
        menuId: menu.id,
        layoutId: layouts.find((layout) => layout.menuId === menu.id)?.id,
      })),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  readonly activePage$: Observable<ResolvedPage | null> = combineLatest([
    this.activeMenuId,
    this.menuConfigs,
    this.widgetConfigs,
    this.layoutConfigs,
  ]).pipe(
    map(([menuId, menus, widgets, layouts]) =>
      this.resolvePage(menuId, menus, widgets, layouts),
    ),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  readonly viewModel$: Observable<ShellViewModel> = combineLatest([
    this.userSettings,
    this.navigation$,
    this.activePage$,
    this.activePath,
  ]).pipe(
    filter(
      (value): value is [ShellSettings, MenuItem[], ResolvedPage, string] =>
        value[0] !== null && value[2] !== null,
    ),
    map(([settings, menu, page, activePath]) => ({
      settings,
      menu,
      page,
      activePath,
    })),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  load(): Observable<void> {
    if (!this.loadRequest$) {
      this.loadRequest$ = forkJoin({
        menus: this.api.getMenuItems(),
        widgets: this.api.getWidgets(),
        layouts: this.api.getLayouts(),
        settings: this.api.getUserSettings(),
      }).pipe(
        tap(({ menus, widgets, layouts, settings }) => {
          this.menuConfigs.next(menus);
          this.widgetConfigs.next(widgets);
          this.layoutConfigs.next(layouts);
          this.userSettings.next(settings);
        }),
        map(() => undefined),
        shareReplay({ bufferSize: 1, refCount: false }),
      );
    }
    return this.loadRequest$;
  }

  navigate(path: string): void {
    void this.router.navigateByUrl(path);
  }

  selectMenu(menuId: string): void {
    const menu = this.menuConfigs.value.find((item) => item.id === menuId);
    if (!menu) return;
    this.activeMenuId.next(menuId);
    this.activePath.next(this.menuPath(menu));
  }

  resolvePageByMenuId(menuId: string): ResolvedPage | null {
    return this.resolvePage(
      menuId,
      this.menuConfigs.value,
      this.widgetConfigs.value,
      this.layoutConfigs.value,
    );
  }

  registerWidget(menuId: string, widget: WidgetConfig): boolean {
    const layout = this.layoutConfigs.value.find((item) => item.menuId === menuId);
    if (!layout) return false;

    const widgets = this.widgetConfigs.value.filter((item) => item.id !== widget.id);
    this.widgetConfigs.next([...widgets, widget]);
    this.layoutConfigs.next(
      this.layoutConfigs.value.map((item) =>
        item.id === layout.id
          ? { ...item, widgetIds: [...item.widgetIds.filter((id) => id !== widget.id), widget.id] }
          : { ...item, widgetIds: item.widgetIds.filter((id) => id !== widget.id) },
      ),
    );
    return true;
  }

  deleteWidget(widgetId: string): void {
    this.widgetConfigs.next(
      this.widgetConfigs.value.filter((widget) => widget.id !== widgetId),
    );
    this.layoutConfigs.next(
      this.layoutConfigs.value.map((layout) => ({
        ...layout,
        widgetIds: layout.widgetIds.filter((id) => id !== widgetId),
      })),
    );
  }

  saveMenu(menu: MenuConfig, title: string, columns: 1 | 2 | 3): boolean {
    const exists = this.menuConfigs.value.some((item) => item.id === menu.id);
    this.menuConfigs.next(
      exists
        ? this.menuConfigs.value.map((item) => (item.id === menu.id ? menu : item))
        : [...this.menuConfigs.value, menu],
    );

    const layout = this.layoutConfigs.value.find((item) => item.menuId === menu.id);
    if (layout) {
      this.layoutConfigs.next(
        this.layoutConfigs.value.map((item) =>
          item.id === layout.id
            ? {
                ...item,
                title,
                eyebrow: menu.parentId ? `${menu.parentId} / ${menu.label}` : menu.label,
                presentation: { ...item.presentation, columns },
              }
            : item,
        ),
      );
    } else {
      this.layoutConfigs.next([
        ...this.layoutConfigs.value,
        {
          id: `${menu.id}-layout`,
          menuId: menu.id,
          title,
          eyebrow: menu.parentId ? `${menu.parentId} / ${menu.label}` : menu.label,
          widgetIds: [],
          presentation: { columns, gap: 18 },
        },
      ]);
    }
    return true;
  }

  deleteMenu(menuId: string): void {
    const removed = new Set<string>([menuId]);
    let changed = true;
    while (changed) {
      changed = false;
      this.menuConfigs.value.forEach((menu) => {
        if (menu.parentId && removed.has(menu.parentId) && !removed.has(menu.id)) {
          removed.add(menu.id);
          changed = true;
        }
      });
    }

    const removedLayouts = this.layoutConfigs.value.filter((layout) => removed.has(layout.menuId));
    const remainingLayouts = this.layoutConfigs.value.filter((layout) => !removed.has(layout.menuId));
    const remainingWidgetIds = new Set(remainingLayouts.flatMap((layout) => layout.widgetIds));
    const candidateWidgetIds = new Set(removedLayouts.flatMap((layout) => layout.widgetIds));

    this.menuConfigs.next(this.menuConfigs.value.filter((menu) => !removed.has(menu.id)));
    this.layoutConfigs.next(remainingLayouts);
    this.widgetConfigs.next(
      this.widgetConfigs.value.filter(
        (widget) => !candidateWidgetIds.has(widget.id) || remainingWidgetIds.has(widget.id),
      ),
    );
  }

  private menuPath(menu: MenuConfig): string {
    return menu.parentId
      ? `/menu/${menu.parentId}/${menu.id}`
      : `/menu/${menu.id}`;
  }

  private buildMenuTree(configs: MenuConfig[]): MenuItem[] {
    const childrenByParent = new Map<string, MenuItem[]>();

    configs
      .filter((item) => item.parentId)
      .sort((a, b) => a.order - b.order)
      .forEach((item) => {
        const children = childrenByParent.get(item.parentId!) ?? [];
        children.push({ ...item, path: this.menuPath(item) });
        childrenByParent.set(item.parentId!, children);
      });

    return configs
      .filter((item) => !item.parentId)
      .sort((a, b) => a.order - b.order)
      .map((item) => ({
        ...item,
        path: this.menuPath(item),
        children: childrenByParent.get(item.id),
      }));
  }

  private resolvePage(
    menuId: string,
    menus: MenuConfig[],
    widgets: WidgetConfig[],
    layouts: LayoutConfig[],
  ): ResolvedPage | null {
    const menu = menus.find((item) => item.id === menuId);
    if (!menu) return null;

    const layout = layouts.find((item) => item.menuId === menu.id);
    if (!layout) return null;

    const widgetsById = new Map(widgets.map((widget) => [widget.id, widget]));
    return {
      layoutId: layout.id,
      path: this.menuPath(menu),
      title: layout.title,
      eyebrow: layout.eyebrow,
      columns: layout.presentation.columns,
      gap: layout.presentation.gap,
      widgets: layout.widgetIds
        .map((widgetId) => widgetsById.get(widgetId))
        .filter(
          (widget): widget is WidgetConfig =>
            widget !== undefined &&
            (widget.status === undefined || widget.status === 'published'),
        ),
    };
  }
}
