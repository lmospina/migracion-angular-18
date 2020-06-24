import { Component, OnInit } from '@angular/core';

import { WsLoginService } from '../../../services/user/ws-login.service';
import { ListarActasService } from '../../../services/ordenescompra/listar-actas/listar-actas.service';

@Component({
  selector: 'app-listar-autorizaciones',
  templateUrl: './listar-autorizaciones.component.html',
  styleUrls: ['./listar-autorizaciones.component.scss']
})
export class ListarAutorizacionesComponent implements OnInit {

  opened_:  boolean;

  listadoAutorizaciones : any[] = [];
  ColumnWidth = {};
  ColumnName = {};

  empresas = [
    { name:"FARMACIAS DUANA", id:"1" },
    { name:"COSMITET LTDA", id:"2" },
    { name:"DUANA & CIA LTDA", id:"3" },
    { name:"FARMACIA DUANA NORTE", id:"4" },
    { name:"BOD BQUILLA DUANA", id:"5" },
    { name:"BODEGA VIRTUAL DUANA", id:"6" }
  ];
  empresaSeleccionada = "";
  tiposBusqueda = [
    { viewValue:"Orden", value:"1" },
    { viewValue:"Producto", value:"2" }
  ]
  tipoBusquedaSeleccionada = "";
  placeholderBuscadores = "Buscar";

  constructor(private WsLoginService:WsLoginService, private ListarActasService:ListarActasService) { }

  subscribeOpenedMenu(){
    this.WsLoginService.opened_.subscribe(opened_ => {
      this.opened_ = opened_;
    })
  }

  listarAutorizaciones(){
    this.listadoAutorizaciones = this.ListarActasService.listarAutorizaciones();
  }

  obtenerEmpresa($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.empresaSeleccionada = $event.id;
  }

  obtenerTipoBusqueda($event){
    //event trae todo el objeto seleccionado, no solo el id
    this.tipoBusquedaSeleccionada = $event;
    this.placeholderBuscadores = ($event == 1) ? "No. Orden" : "No. Producto";
    console.log("obteniendo select tipo busqueda desde component: ", this.tipoBusquedaSeleccionada, " ", this.placeholderBuscadores );
  }

  ngOnInit(): void {
    this.subscribeOpenedMenu();
    this.listarAutorizaciones();
  }

}
