import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { ResolvedPage } from '../core/models/shell-config';
import { CpbConfigService } from '../service/cpb-config.service';

export const widgetResolver: ResolveFn<ResolvedPage> = (route) => {
  const config = inject(CpbConfigService);
  const router = inject(Router);
  const menuId = route.paramMap.get('menuId') ?? 'overview';

  return config.load().pipe(
    map(() => {
      const page = config.resolvePageByMenuId(menuId);
      if (!page) {
        return new RedirectCommand(router.parseUrl('/menu/overview'));
      }
      config.selectMenu(menuId);
      return page;
    }),
  );
};
