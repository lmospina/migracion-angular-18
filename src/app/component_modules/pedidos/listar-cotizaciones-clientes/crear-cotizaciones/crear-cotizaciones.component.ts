import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { global } from '../../../../helpers_g/global';
import Form from '../../../../helpers_g/form';
import { CrearCotizacionesService } from '../../../../services/pedidos/listar-cotizaciones-clientes/crear-cotizaciones/crear-cotizaciones.service';
import { SnackBarService } from '../../../../services/snackBar/snack-bar.service';

@Component({
  selector: 'app-crear-cotizaciones',
  templateUrl: './crear-cotizaciones.component.html',
  styleUrls: ['./crear-cotizaciones.component.scss']
})
export class CrearCotizacionesComponent implements OnInit {

    tipoCotizacion: number;
    clientes: any[] = [];
    clienteSeleccionado: {};
    bloquear : boolean = false;
    config  = {ctrl: this};


    constructor(
        private route: ActivatedRoute,
        public form: Form,
        private crearCotizacionesService: CrearCotizacionesService,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        console.log('esta es la informacion del modulo', global.modulo)
        this.route.data.subscribe((data) => {
            this.tipoCotizacion = data.tipoPedido;
            console.log('this.tipoCotizacion', this.tipoCotizacion);
        });
    }


    async obtenerClientes(terminoBusqueda){
        let data = [];
        let response = await this.crearCotizacionesService.obtenerClientes({terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        response.payload.forEach((item) => {
            if ((item.tipo_id_tercero != 'AS' && item.tipo_id_tercero != 'CE' && item.tercero_id.length > 6) ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '505') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '84') ||
            (item.tipo_id_tercero === 'AS' && item.tercero_id === '258') ||
            (item.tipo_id_tercero === 'NIT' && item.tercero_id === '17') ||
            (item.tipo_id_tercero === 'CC' && item.tercero_id === '1083') ||
            (item.tipo_id_tercero === 'CE' && item.tercero_id === '10365'))
                data.push(item);

        });
        return data;
    }

    deshabilitar(item){
        return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
    }
    obtenerClienteSeleccionado($event){
        this.clienteSeleccionado = $event;
    }



}
