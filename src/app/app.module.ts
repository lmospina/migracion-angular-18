import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MaterialModule } from './material/material.module';
import { FormsModule } from '@angular/forms';
import { MainToolbarComponent } from './main-toolbar/main-toolbar.component';
import { LoginComponent } from './login/login.component';
import { SideBarMenuComponent } from './side-bar-menu/side-bar-menu.component';

@NgModule({
  declarations: [
    AppComponent,
    MainToolbarComponent,
    LoginComponent,
    SideBarMenuComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,
    MaterialModule,
    FormsModule
  ],
  providers: [],
  bootstrap: [AppComponent]
})
export class AppModule { }
