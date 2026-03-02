import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from '../services/authService/auth.service';

@Injectable({
    providedIn: 'root'
})
export class RoleGuard implements CanActivate {
    constructor(private authService: AuthService, private router: Router) { }

    canActivate(route: ActivatedRouteSnapshot): boolean {
        const allowedRoles = route.data['allowedRoles'] as string[];
        const user = this.authService.getUser();
        const userRole = user?.role;
        console.log(userRole)
        if (userRole && allowedRoles.map(r => r.toLowerCase()).includes(userRole.toLowerCase())) {
            return true;
        }

        // Nëse nuk lejohet → ridrejto tek login
        this.router.navigate(['/login']);
        return false;
    }
}
