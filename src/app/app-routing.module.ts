import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { SismedComponent } from './reportes/sismed/sismed.component';
import { AppComponent } from './app.component';
//DialogOverviewExampleDialog

const routes: Routes = [
  { path: 'reportes/#/Sismed', component: SismedComponent, pathMatch: 'full' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }
