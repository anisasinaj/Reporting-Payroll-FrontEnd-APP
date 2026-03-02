import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { PagesRoutes } from './pages/pages.routing'; // ✅ importo routes nga pages.routing

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(PagesRoutes), // ✅ konfigurimi i rrugëve
    provideHttpClient()         // ✅ për të përdorur HttpClient në service-t
  ]
};
