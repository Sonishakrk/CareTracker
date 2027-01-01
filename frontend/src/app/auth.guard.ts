import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';
import { AuthService } from './services/auth.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.checked()) {
    return auth.user() ? true : router.createUrlTree(['/login']);
  }

  return auth.checkSession().pipe(
    map((sessionAvailable) => sessionAvailable && auth.user()
      ? true
      : router.createUrlTree(['/login']))
  );
};

export const providerGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowed = () => auth.user()?.role?.toUpperCase() === 'PROVIDER';
  if (auth.checked()) {
    return allowed() ? true : router.createUrlTree(['/patients']);
  }

  return auth.checkSession().pipe(
    map(() => allowed() ? true : router.createUrlTree(['/patients']))
  );
};

export const staffGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const allowed = () => auth.user()?.role?.toUpperCase() !== 'PROVIDER';
  if (auth.checked()) {
    return allowed() ? true : router.createUrlTree(['/provider-dashboard']);
  }

  return auth.checkSession().pipe(
    map(() => allowed() ? true : router.createUrlTree(['/provider-dashboard']))
  );
};
