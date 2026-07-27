import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { take } from 'rxjs';
import { CpbConfigService } from './cpb-config.service';

describe('CpbConfigService', () => {
  let service: CpbConfigService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    service = TestBed.inject(CpbConfigService);
  });

  it('resolves a page by joining menu, layout, and widget records', (done) => {
    service.load().subscribe(() => {
      service.viewModel$.pipe(take(1)).subscribe((viewModel) => {
        expect(viewModel.page.layoutId).toBe('overview-layout');
        expect(viewModel.page.widgets.map((widget) => widget.id)).toEqual([
          'overview-kpis',
          'architecture-guide',
          'recent-activity',
        ]);
        done();
      });
    });
  });

  it('builds nested navigation from flat parent references', (done) => {
    service.load().subscribe(() => {
      service.navigation$.pipe(take(1)).subscribe((menu) => {
        const analytics = menu.find((item) => item.id === 'analytics');
        expect(analytics?.children?.map((item) => item.id)).toEqual([
          'executive-report',
          'web-insights',
        ]);
        expect(analytics?.children?.[0].path).toBe(
          '/menu/analytics/executive-report',
        );
        const componentLab = menu.find((item) => item.id === 'component-lab');
        expect(componentLab?.children?.map((item) => item.id)).toEqual([
          'runtime-gallery',
          'ui-patterns',
          'healthcare',
          'banking',
          'hospitality',
          'media',
          'embed-lab',
        ]);
        expect(menu.find((item) => item.id === 'admin')?.path).toBe('/menu/admin');
        done();
      });
    });
  });

  it('registers a runtime widget into an existing page layout', (done) => {
    service.load().subscribe(() => {
      const registered = service.registerWidget('ui-patterns', {
        id: 'registered-demo',
        title: 'Registered demo',
        type: 'mfe',
        remoteEntry: 'http://localhost:4201/remoteEntry.js',
        remoteName: 'enterpriseUi',
        exposedModule: './EnterpriseWidgetsModule',
        moduleName: 'EnterpriseWidgetsModule',
        componentName: 'DynamicTableComponent',
      });

      expect(registered).toBeTrue();
      expect(service.resolvePageByMenuId('ui-patterns')?.widgets.at(-1)?.id).toBe(
        'registered-demo',
      );
      done();
    });
  });

  it('creates and updates a menu with its page layout', (done) => {
    service.load().subscribe(() => {
      expect(
        service.saveMenu(
          { id: 'risk-center', label: 'Risk center', icon: 'component', order: 60 },
          'Risk operations',
          2,
        ),
      ).toBeTrue();
      expect(service.resolvePageByMenuId('risk-center')?.title).toBe('Risk operations');
      expect(service.resolvePageByMenuId('risk-center')?.columns).toBe(2);

      service.saveMenu(
        { id: 'risk-center', label: 'Enterprise risk', icon: 'component', order: 60 },
        'Enterprise risk operations',
        3,
      );
      expect(service.menuConfigs.value.filter((menu) => menu.id === 'risk-center').length).toBe(1);
      expect(service.resolvePageByMenuId('risk-center')?.columns).toBe(3);
      done();
    });
  });

  it('deletes menu descendants and widgets that are no longer referenced', (done) => {
    service.load().subscribe(() => {
      service.saveMenu(
        { id: 'demo-parent', label: 'Demo', icon: 'component', order: 60 },
        'Demo',
        1,
      );
      service.saveMenu(
        {
          id: 'demo-child',
          parentId: 'demo-parent',
          label: 'Child',
          icon: 'component',
          order: 10,
        },
        'Child',
        1,
      );
      service.registerWidget('demo-child', {
        id: 'demo-html',
        title: 'Demo HTML',
        type: 'html',
        html: '<p>Demo</p>',
      });

      service.deleteMenu('demo-parent');

      expect(service.menuConfigs.value.some((menu) => menu.id.startsWith('demo-'))).toBeFalse();
      expect(service.widgetConfigs.value.some((widget) => widget.id === 'demo-html')).toBeFalse();
      done();
    });
  });

  it('resolves mixed iframe and Power BI widgets for the embed lab', (done) => {
    service.load().subscribe(() => {
      const page = service.resolvePageByMenuId('embed-lab');
      expect(page?.widgets.map((widget) => widget.type)).toEqual([
        'iframe',
        'power-bi',
      ]);
      expect(page?.columns).toBe(2);
      done();
    });
  });
});
