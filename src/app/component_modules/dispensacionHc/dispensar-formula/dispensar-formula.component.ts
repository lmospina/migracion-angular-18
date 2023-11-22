import { Component, OnInit } from '@angular/core';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import Tabla from '../../../helpers_g/tabla';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';



@Component({
  selector: 'app-dispensar-formula',
  templateUrl: './dispensar-formula.component.html',
  styleUrls: ['./dispensar-formula.component.scss']
})
export class DispensarFormulaComponent implements OnInit {

  filtroBusqueda: string = '';
  tipoBusqueda : any = [];
  tiposBusqueda = [
    { viewValue: 'Evolucion', id: 'EV', },
    { viewValue: 'Formulacion', id: '0', },
    { viewValue: 'Transcripcion', id: '1', },
    { viewValue: 'Form. Insumo', id: '2', },
    { viewValue: 'Trans. Insumo', id: '3', },
  ]

  colums: any = { ...this.tabla.columnas };

  listaTipoDocumento: any = [];

  constructor(
    private  service: DispensarFormulangService,
    public tabla: Tabla,
    private _snackBar: SnackBarService,


  ) { }

  asignar(model: string, event: any) {
    console.log(`asignar: \n model: ${model} \n event: ${event} `);
    // this[model] = event;
  }

  async listarTipoDocumento() {    
    let listadoTipoDocumento = await this.service.get('listarTipoDocumento', {});
    
    if (this._snackBar.valError(listadoTipoDocumento)) return;
    this.listaTipoDocumento = listadoTipoDocumento.payload;
    console.log("veamos que hay en el listadoTipoDocumento >>>> ", this.listaTipoDocumento);
  }


  

  async ngOnInit(): Promise<void> {
    await this.listarTipoDocumento();
    this.tiposBusqueda = this.tiposBusqueda.concat(this.listaTipoDocumento );
    console.log("this.tiposBusqueda >>>> ",this.tiposBusqueda );
    

  }

}
