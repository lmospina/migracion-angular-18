import { Component, OnInit } from '@angular/core';
import { Abc1Service } from 'src/app/services/bodegas/ABC1/abc1.service';
import { Router } from "@angular/router";
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';
import { StepService } from 'src/app/services/step-service.service';

@Component({
  selector: 'app-abc1',
  templateUrl: './abc1.component.html',
  styleUrls: ['./abc1.component.scss']
})
export class ABC1Component implements OnInit {
  
  data = null;
  loading: boolean = false;
  fechaInicial: string = '';
  fechaFinal: string = '';
  tipoBusqueda: any = [];
  filtroBusqueda: string = '';
  

  documentosAjustes: any = [];
  tiposBusqueda = [
    { id: '0', descripcion: 'Descripcion' },
    { id: '1', descripcion: 'Molecula' },
    { id: '2', descripcion: 'Codigo' },
  ];

  constructor(
    private router: Router,
    private _snackBar: SnackBarService,
    private  service: Abc1Service,
    private stepService: StepService,
  ) { 
    this.data = this.router.getCurrentNavigation().extras.state;
  }

  /**
* asigna valor a las valirables
* @param model nombre de la variable
* @param event valor que se quiere asignar
*/
  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    this[model] = event;
  }
  
  async listarAgrupar(filtro) {

    this.loading = true;
    var obj = {
      tipoBusqueda: this.tipoBusqueda.id,
      filtroBusqueda: this.filtroBusqueda,
      fechaInicial: this.fechaInicial,
      fechaFinal: this.fechaFinal,
      prefijo: this.data.prefijo
    }

    this.service.comunicacionesService.showLoader();
    let listar_agrupar = await this.service.get('listarAgrupar', obj);
    this.loading = false;
    this.service.comunicacionesService.hideLoader();
    if (this._snackBar.valError(listar_agrupar)) return;
    this.documentosAjustes=listar_agrupar.payload

    this.stepService.documentosAjustes =this.documentosAjustes;
  }

  

  ngOnInit(): void {
    console.log("this.data en ABC >>>> ", this.data);
    
    // this.listarAgrupar(this.filtroBusqueda)
    this.tipoBusqueda= this.tiposBusqueda[0]
    this.stepService.documentosAjustes =[]

  }

}
