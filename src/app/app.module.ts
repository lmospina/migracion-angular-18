import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MatSnackBar } from '@angular/material/snack-bar';

import { MatChipsModule } from '@angular/material/chips';


import {MatDialogRef} from '@angular/material/dialog';


import { MaterialModule } from './material/material.module';
import { FormsModule } from '@angular/forms';


import { NgxDatatableModule } from '@swimlane/ngx-datatable';

// Component Utilities

import { MainToolbarComponent } from './component_utilities/main-toolbar/main-toolbar.component';
import { SideBarMenuComponent } from './component_utilities/side-bar-menu/side-bar-menu.component';
import { GeneralLoaderComponent } from './component_utilities/general-loader/general-loader.component';
import { DftDatePickerComponent } from './component_utilities//dft-date-picker/dft-date-picker.component';
import { DftSelectComponent } from './component_utilities/dft-select/dft-select.component';
import { DftTituloModuloComponent } from './component_utilities/dft-titulo-modulo/dft-titulo-modulo.component';
import { DftDataTableNPXComponent } from './component_utilities/dft-data-table-npx/dft-data-table-npx.component';
import { EjemploNpxDataTableComponent } from './component_utilities/ejemplo-npx-data-table/ejemplo-npx-data-table.component';
import { RutaNoAutorizadaContenedor } from './component_utilities/ruta-no-autorizada-contenedor/ruta-no-autorizada-contenedor.component';
import { RutaNoAutorizadaDialog } from './component_utilities/ruta-no-autorizada-dialog/ruta-no-autorizada-dialog.component';
import { DftAlertMessageOneBtnComponent } from './component_utilities/dft-alert-message-one-btn/dft-alert-message-one-btn.component';
import { DftSelectSearchNgxComponent } from './component_utilities/dft-select-search-ngx/dft-select-search-ngx.component';
import { CambiarPasswordComponent } from './component_utilities/cambiar-password/cambiar-password.component';


import { LoginComponent } from './component_modules/login/login.component';

@NgModule({
  declarations: [
    AppComponent,

    MainToolbarComponent,
    SideBarMenuComponent,
    GeneralLoaderComponent,
    DftDatePickerComponent,
    DftSelectComponent,
    DftTituloModuloComponent,
    DftDataTableNPXComponent,
    EjemploNpxDataTableComponent,
    RutaNoAutorizadaContenedor,
    RutaNoAutorizadaDialog,
    DftAlertMessageOneBtnComponent,
    CambiarPasswordComponent,
    DftSelectSearchNgxComponent,

    LoginComponent,

  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    BrowserAnimationsModule,

    MaterialModule,
    FormsModule,
    MatChipsModule,

    NgxDatatableModule


  ],
  providers: [MatSnackBar],
  bootstrap: [AppComponent]
})
export class AppModule { }
