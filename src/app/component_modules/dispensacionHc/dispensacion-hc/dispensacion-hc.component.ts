import { Component, OnInit } from '@angular/core';
import { DispensarFormulangService } from 'src/app/services/dispensacionHc/dispensar-formula/dispensar-formulang.service';
import { SnackBarService } from 'src/app/services/snackBar/snack-bar.service';

@Component({
  selector: 'app-dispensacion-hc',
  templateUrl: './dispensacion-hc.component.html',
  styleUrls: ['./dispensacion-hc.component.scss']
})

export class DispensacionHcComponent implements OnInit {
  
  step: number = 0;
  waitDatos: number = 0;
  dataPrincipal: any = [];


  
  esUsuarioFarmaciaApoyo: boolean = false;
  listaTipoDocumento: any = [];
  farmaciasApoyo = [
    {
      id: 'NA',
      descripcion: 'Sin Asignar',
      fecha_creacion: '2023-08-04T15:37:29.275Z',
      fecha_actualzacion: null,
      estado: '1'
  }
  ];


  tiposBusquedaPaciente: any = [];
  // tiposBusquedaFormula = [
  //   { id: 'EV', descripcion: 'Evolucion' },
  //   { id: '0', descripcion: 'Formulacion' },
  //   { id: '1', descripcion: 'Transcripcion' },
  //   { id: '2', descripcion: 'Form. Insumo' },
  //   { id: '3', descripcion: 'Trans. Insumo' },
  // ];

  constructor(
    private service: DispensarFormulangService,
    private _snackBar: SnackBarService,

  ) { }


  async listarFarmaciasApoyo(value=null)
  {

    var obj = {
      filtro: value
    }
    let listaFA = await this.service.get('listarFarmaciasApoyo', {});
    
    
    // this.farmaciasApoyo = listaFA.payload;
    console.log("listarFarmaciasApoyo>>>> ", this.farmaciasApoyo);
    console.log("listaFA>>>> ", listaFA);
    this.farmaciasApoyo = this.farmaciasApoyo.concat(listaFA.payload);
    console.log("despues del concat>>>> ", this.farmaciasApoyo);

  }

  async otenerUserFarmaApoyo ()
  {
    let userFA = await this.service.get('esUsuarioFarmaciaApoyo', {});
    if (this._snackBar.valError(userFA)) return;
    console.log("enserio > otenerUserFarmaApoyo >>>>> ", userFA);
    
    this.esUsuarioFarmaciaApoyo = userFA.payload;
    console.log("otenerUserFarmaApoyo>>>> ", this.esUsuarioFarmaciaApoyo);
  }

  async listarTipoDocumento() {
    let listadoTipoDocumento = await this.service.get('listarTipoDocumento', {});

    if (this._snackBar.valError(listadoTipoDocumento)) return;
    this.listaTipoDocumento = listadoTipoDocumento.payload;
      // this.tiposBusqueda = this.listaTipoDocumento;
    
  }

  async ngOnInit(): Promise<void> {

    await this.otenerUserFarmaApoyo();
    await this.listarFarmaciasApoyo();
    await this.listarTipoDocumento();

    this.dataPrincipal = {
      esUsuarioFarmaciaApoyo: this.esUsuarioFarmaciaApoyo,
      listaTipoDocumento: this.listaTipoDocumento,
      farmaciasApoyo: this.farmaciasApoyo
    }
    this.waitDatos = 1;

    console.log("EN PRINCIPAL  this.dataPrincipal ----------------- >>>>",  this.dataPrincipal);
    

  }

}
