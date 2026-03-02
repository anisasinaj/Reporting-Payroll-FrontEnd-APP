import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';
import { HttpClientModule } from '@angular/common/http';

import { AppRoutingModule } from './app.routes';
import { PagesModule } from './pages/pages.module';
import { AppComponent } from './app.component';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';

@NgModule({
  declarations: [AppComponent],
  imports: [
    BrowserModule,
    HttpClientModule,
    PagesModule,      // për LoginComponent dhe ReactiveFormsModule
    AppRoutingModule
  ],
   providers: [
    { provide: LocationStrategy, useClass: HashLocationStrategy } // <-- shto këtë
  ],
  bootstrap: [AppComponent]
})
export class AppModule {}
