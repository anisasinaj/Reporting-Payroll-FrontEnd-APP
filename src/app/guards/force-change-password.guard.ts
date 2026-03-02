import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/authService/auth.service';

@Injectable({
    providedIn: 'root'
})
export class ForceChangePasswordGuard implements CanActivate {

    constructor(private authService: AuthService, private router: Router) { }

    canActivate(route: ActivatedRouteSnapshot): boolean {
        const user = this.authService.getUser();

        // Lejo settings gjithmonë
        if (route.routeConfig?.path === 'settings') {
            return true;
        }

        // Nëse user ka mustChangePassword = true, ridrejto te settings
        if (user?.mustChangePassword) {
            this.router.navigate(['/dashboard/settings']);
            return false;
        }

        return true;
    }
}
