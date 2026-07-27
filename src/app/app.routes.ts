import { Routes } from '@angular/router';
import { widgetResolver } from './resolver/widget.resolver';

const contentProviderRoute = {
  loadComponent: () =>
    import('./content-providers/content-provider-page.component').then(
      (module) => module.ContentProviderPageComponent,
    ),
  resolve: { page: widgetResolver },
};

export const routes: Routes = [
  {
    path: 'menu/:menuId',
    ...contentProviderRoute,
  },
  {
    path: 'menu/:parentHeader/:menuId',
    ...contentProviderRoute,
  },
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'menu/overview',
  },
  {
    path: '**',
    redirectTo: 'menu/overview',
  },
];
