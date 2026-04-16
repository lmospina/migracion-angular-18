import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';    //Angular 15
//import { MatLegacyDialog as MatDialog, MatLegacyDialogRef as MatDialogRef, MAT_LEGACY_DIALOG_DATA as MAT_DIALOG_DATA } from '@angular/material/legacy-dialog';
import { OrdenesCompraService } from '../../../../../services/ordenescompra/ordenesCompra.service';
import { FormBuilder } from '@angular/forms';
import { FormCrearOrdenCompraComponent } from '../form-crear-orden-compra.component'

@Component({
    selector: 'app-form-detalle-producto',
    templateUrl: './form-detalle-producto.component.html',
    styleUrls: ['./form-detalle-producto.component.scss']
})

export class FormDetalleProducto implements OnInit{

    codigoProducto : string = '';
    descripcionProducto : string = '';
    iva : any = 0;
    cantidadPresentacion : any = 0;
    presentacion : string = '';
    ultimaCompra : any = 0;
    unidades : any = null;
    precioCompra : any = null;
    valorPresentacion : any = null;
    cantidad : any = null;
    disableButton : boolean = true;
    habilitarButton : boolean = true;
    cambios: any[] = [];
    // productosOrdenes : any[] = [];

    constructor(
        public dialogRef: MatDialogRef<FormCrearOrdenCompraComponent>,
        @Inject(MAT_DIALOG_DATA) public data: any,
        public dialog: MatDialog)  {}

    ngOnInit(){
        this.dataDetalleProdcuto();
    }

    obtenerCantidad(event){
        this.cantidad = event;
        this.validarDatos();
    }

    obtenerCantidadPresentacion(event){
        this.cantidadPresentacion = event;
        this.validarDatos();
    }

    obtenerValorPrestacion(event){
        this.valorPresentacion = event;
        this.validarDatos();
    }

    validarDatos(){
        this.disableButton = (this.cantidad !== null && this.cantidadPresentacion !== null  && this.valorPresentacion !== null) ? false : true;
    }

    //Obtiene los datos a mostrar en ventana de detalle
    async dataDetalleProdcuto(){
        let data = this.data;

        this.codigoProducto = data.codigo_producto;
        this.descripcionProducto = data.descripcion_producto;
        this.iva = data.iva;
        this.cantidadPresentacion = data.cantidad;
        this.presentacion = data.presentacion;
        this.ultimaCompra = data.ultima_compra;
    }

    //Calcula las unidades y precio de compra
    calcularPrecioCompra(){
        this.unidades = (this.cantidadPresentacion * this.cantidad);
        this.precioCompra = ((this.cantidad * this.valorPresentacion) / (this.cantidadPresentacion * this.cantidad));
        this.habilitarButton = false;

        this.cambios.push({cantidad:this.unidades, ultima_compra:this.precioCompra})
    }

    //Cierra ventana sin hacer ningun cambio
    cancelClick(): void {
        this.dialogRef.close();
    }

    //Cierra ventana y envia los datos ajustados
    aceptClick():void {
        this.dialogRef.close(this.cambios[0]);
    }
}
