import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { global } from '../../../../helpers_g/global';
import Form from '../../../../helpers_g/form';

@Component({
  selector: 'app-crear-cotizaciones',
  templateUrl: './crear-cotizaciones.component.html',
  styleUrls: ['./crear-cotizaciones.component.scss']
})
export class CrearCotizacionesComponent implements OnInit {

    tipoCotizacion: number;
    clientes: any[];
    clienteSeleccionado: {};
    bloquear : boolean = false;
    metodoClientes: {} = {get: "OrdenesCompraService.obtenerProveedores", list: "OrdenesCompraService.listarproveedores"};


    constructor(
        private route: ActivatedRoute,
        public form: Form,
    ) { }

    ngOnInit(): void {
        console.log('esta es la informacion del modulo', global.modulo)
        this.route.data.subscribe((data) => {
            this.tipoCotizacion = data.tipoPedido;
            console.log('this.tipoCotizacion', this.tipoCotizacion);
        });
    }


    obtenerClienteSeleccionado($event){
        //event trae todo el objeto seleccionado, no solo el id
        this.clienteSeleccionado = $event;
    }



}
