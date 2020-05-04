import { BrowserModule } from '@angular/platform-browser';
import { NgModule } from '@angular/core';

//import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { MaterialModule } from './material/material.module';
import { FormsModule } from '@angular/forms';
import { MainToolbarComponent } from './main-toolbar/main-toolbar.component';
import { LoginComponent } from './login/login.component';
import { SideBarMenuComponent } from './side-bar-menu/side-bar-menu.component';
import { GeneralLoaderComponent } from './component_utilities/general-loader/general-loader.component';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { SismedComponent } from './reportes/sismed/sismed.component';
import { DftDatePickerComponent } from './dft-date-picker/dft-date-picker.component';
import { DftSelectComponent } from './dft-select/dft-select.component';
import { DftTituloModuloComponent } from './dft-titulo-modulo/dft-titulo-modulo.component';
import { AgGridModule } from 'ag-grid-angular';
import 'ag-grid-enterprise';
import { EjemploNpxDataTableComponent } from './component_utilities/ejemplo-npx-data-table/ejemplo-npx-data-table.component';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { DftDataTableNPXComponent } from './component_utilities/dft-data-table-npx/dft-data-table-npx.component';

import { Routes, RouterModule } from "@angular/router";
import { RutaNoPermitidaComponent } from './component_utilities/ruta-no-permitida/ruta-no-permitida.component';
import { AuthGuard } from './app-guard.service';

const appRoutes : Routes = [
  { path: 'reportes/#/Sismed', canActivate: [AuthGuard], component: SismedComponent, pathMatch: 'full' },
  { path: 'no_autorizado', component: RutaNoPermitidaComponent, pathMatch: 'full' }
]


@NgModule({
  declarations: [
    AppComponent,
    MainToolbarComponent,
    LoginComponent,
    SideBarMenuComponent,
    GeneralLoaderComponent,
    SismedComponent,
    DftDatePickerComponent,
    DftSelectComponent,
    DftTituloModuloComponent,
    EjemploNpxDataTableComponent,
    DftDataTableNPXComponent,
    RutaNoPermitidaComponent
  ],
  imports: [
    BrowserModule,
   //AppRoutingModule,
    BrowserAnimationsModule,
    MaterialModule,
    FormsModule,
    MatTableModule,
    MatPaginatorModule,
    MatSortModule,
    AgGridModule.withComponents([]),
    NgxDatatableModule,
    RouterModule.forRoot(appRoutes)
  ],
  providers: [AuthGuard],
  bootstrap: [AppComponent]
})
export class AppModule { }
