import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from "@angular/router";
import {FormBuilder, FormGroup, Validators} from '@angular/forms';
import { global } from '../../../helpers_g/global';
import Form from '../../../helpers_g/form';
import Fecha from '../../../helpers_g/fecha';
import Tabla from '../../../helpers_g/tabla';
import Texto from '../../../helpers_g/texto';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { GestionarPedidosClientesService } from '../../../services/pedidos/gestionar-pedidos-clientes/gestionar-pedidos-clientes.service';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import { ListarProductosClientesComponent } from './listar-productos-clientes/listar-productos-clientes.component';

@Component({
    selector: 'app-gestionar-pedidos-clientes',
    templateUrl: './gestionar-pedidos-clientes.component.html',
    styleUrls: ['./gestionar-pedidos-clientes.component.scss']
})
export class GestionarPedidosClientesComponent implements OnInit {


    pedido: any = {
        tipo: undefined,
        vendedorSelecionado: {},
        clienteSeleccionado: {},
        sedeSeleccionada: {},
        observacion: 'Cotizacion Dusoft nuevo :)',
        fechaCreacion: this.fecha.dateFrmt1(this.fecha.getFechaIncial()),
    }

    clientes: any[] = [];
    sedes: any[] = [];
    vendedores: any = [];
    laboratorios: any = [];
    productos: any = [];
    config  = {ctrl: this};
    bloquear : boolean = false;


    columnas:any = this.tabla.columnas;
    numeroCotizacion:any;

    constructor(
        private route: ActivatedRoute,
        public form: Form,
        public fecha: Fecha,
        public tabla: Tabla,
        public texto: Texto,
        public dialog: MatDialog,
        private service: GestionarPedidosClientesService,
        private _snackBar: SnackBarService
    ) { }

    ngOnInit(): void {
        this.route.data.subscribe((data) => {
            this.pedido.tipo = data.tipo;
        });
        this.listarVendedores();
        this.listarLaboratorios();
        this.inicializarTabla();
        this.tabla.resizeTable(600);
        this.asignar('clienteSeleccionado', null, 'pedido')
    }


    async obtenerClientes(terminoBusqueda){
        let data = [];
        let response = await this.service.obtenerClientes({terminoBusqueda});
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

    async listarVendedores(){
        let response = await this.service.listarVendedores({});
        if(this._snackBar.valError(response)) return [];
        this.vendedores = response.payload;
    }

    async listarLaboratorios(){
        let response = await this.service.listarLaboratorios({});
        if(this._snackBar.valError(response)) return [];
        response.payload.unshift({descripcion: 'Todos', laboratorio_id: ''});
        this.laboratorios = response.payload;
    }

    deshabilitar(item){
        return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
    }

    asignar(campo:string, $event, padre = undefined){
        console.log('$event', $event);
        if(campo == 'clienteSeleccionado'){
            this.pedido.vendedorSelecionado = {
                "tipo_id_vendedor": "CC ",
                "vendedor_id": "67039648",
                "descripcion": "CAICEDO CASTAÑO TATIANA",
                "telefono": "3104680998"
            };
            $event = {
                "tipo_id_tercero": "CC",
                "tercero_id": "1144192826",
                "direccion": "DG 26 E # 73- 11 MARROQUIN II",
                "telefono": "3218827482",
                "email": "yeison.mancilla.0294@gmail.com",
                "nombre_tercero": "YEISON STIVEN MANCILLA ORDOÑEZ",
                "descripcion": "CC 1144192826 - YEISON STIVEN MANCILLA ORDOÑEZ",
                "tipo_bloqueo_id": "1",
                "bloqueo": "ACTIVO",
                "contrato_cliente_id": 2250,
                "pais": "COLOMBIA",
                "departamento": "VALLE DEL CAUCA",
                "municipio": "CALI",
                "estado_contrato": "1",
                "contrato_vigente": false,
                "sw_tipo_producto": "0",
                "sw_unidad_medida": "0"
            };
        }
        if(padre)
            this[padre][campo] = $event;
        else
            this[campo] = $event;
    }

    openDialog(): void {
        const dialogRef = this.dialog.open(ListarProductosClientesComponent, {
            data: {...this.pedido, laboratorios: this.laboratorios}, width: '100%', maxWidth: '95vw', maxHeight: '90vh', height: '100%',
        });

        dialogRef.afterClosed().subscribe(result => {
            console.log('Termineeeeeeeeeeeeeeeeeeeeeeeeeeeee ***********************************',result);
        });
    }


    validacionBuscarProductos(){
        let disabled = false;
        // Validaciones Generales
        if (!this.pedido.clienteSeleccionado?.descripcion)
            disabled = true;
        if (!this.pedido.vendedorSelecionado?.descripcion)
            disabled = true;
        if (this.texto.isEmpty(this.pedido.observacion))
            disabled = true;
        if (this.pedido.clienteSeleccionado?.tercero_id === '805027743' && !this.pedido.sedeSeleccionada.descripcion)
            disabled = true;
        if (this.pedido.clienteSeleccionado?.tercero_id === '830080649' || this.pedido.clienteSeleccionado?.tercero_id === '830023202')
            disabled = true;

        // if ($scope.datos_view.cartera)
        //     disabled = true;
        // Validaciones para la cotizacion
        if (this.numeroCotizacion > 0) {
            // if ($scope.Pedido.get_aprobado_cartera() === '1')
            //     disabled = true;
        }

        // // Solo visualizar
        // if ($scope.datos_view.visualizar)
        //     disabled = true;

        // if($state.is("PedidoCliente")){
        //     disabled = true;
        // }

        //Pedido.get_aprobado_cartera() == 5 || Pedido.getEstadoSolicitud () == 8

        return disabled;
    }

    inicializarTabla() {
        let width = 90;
        let columns:any = [
            {name: 'Codigo', width},
            {name: 'Descripción', width: 200},
            {name: 'Bodega', width},
            {name: 'Cantidad pendiente', width},
            {name: 'I.V.A', width},
            {name: 'Vlr. Unit', width},
            {name: 'Subtotal', width},
            {name: 'Total', width},
            {name: 'Opciones', width},
        ];
        this.columnas.cols = columns;
    //}
  }



}
