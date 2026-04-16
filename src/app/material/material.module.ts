import { NgModule } from '@angular/core';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatIconModule} from '@angular/material/icon';
import { MatBadgeModule } from '@angular/material/badge';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatDividerModule } from '@angular/material/divider';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatTreeModule } from '@angular/material/tree';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatNativeDateModule } from '@angular/material/core';
import { MatStepperModule } from '@angular/material/stepper';
//Angular 15
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatDialogModule } from '@angular/material/dialog';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatMenuModule } from '@angular/material/menu';
import { MatTabsModule } from '@angular/material/tabs';

//Angular 14
//import { MatLegacyCheckboxModule as MatCheckboxModule } from '@angular/material/legacy-checkbox';
//import { MatLegacyMenuModule as MatMenuModule } from '@angular/material/legacy-menu';
//import { MatLegacyTabsModule as MatTabsModule } from '@angular/material/legacy-tabs';
//import { MatLegacyDialogModule as MatDialogModule } from '@angular/material/legacy-dialog';
//import { MatLegacySelectModule as MatSelectModule } from '@angular/material/legacy-select';
//import { MatLegacyCardModule as MatCardModule } from '@angular/material/legacy-card';
//import { MatLegacyFormFieldModule as MatFormFieldModule } from '@angular/material/legacy-form-field'; //Angular 14
//import { MatLegacyInputModule as MatInputModule } from '@angular/material/legacy-input';
//import { MatLegacyProgressSpinnerModule as MatProgressSpinnerModule } from "@angular/material/legacy-progress-spinner"; //Angular 14
//import { MatLegacyButtonModule as MatButtonModule } from '@angular/material/legacy-button'; //Angular 14



import { NgxMatSelectSearchModule } from 'ngx-mat-select-search';
//import {MatDialog, MatDialogRef, MAT_DIALOG_DATA} from '@angular/material/dialog';
//import {MatDialogModule} from '@angular/material';
//import { MatMomentDateModule } from "@angular/material-moment-adapter";

const MaterialComponents =[
  MatButtonModule,
  MatButtonToggleModule,
  MatIconModule,
  MatBadgeModule,
  MatProgressSpinnerModule,
  MatToolbarModule,
  MatSidenavModule,
  MatFormFieldModule,
  MatInputModule,
  MatDividerModule,
  MatCardModule,
  MatExpansionModule,
  MatSelectModule,
  MatTreeModule,
  MatDatepickerModule,
  FormsModule,
  ReactiveFormsModule,
  MatNativeDateModule,
  MatDialogModule,
  NgxMatSelectSearchModule,
  MatStepperModule,
  MatCheckboxModule,
  MatMenuModule,
  MatTabsModule
  //MatDialog,
  //MatDialogRef//,
  //MatMomentDateModule
]

@NgModule({
  imports: [
    MaterialComponents
  ],
  exports:[
    MaterialComponents
  ]
})
export class MaterialModule { }
