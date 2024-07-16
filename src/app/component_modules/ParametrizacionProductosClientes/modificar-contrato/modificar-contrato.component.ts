import { Component, OnInit,AfterViewInit, ElementRef, Inject, ViewChild  } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ParametrizacionProductosClientesComponent } from '../parametrizacion-productos-clientes/parametrizacion-productos-clientes.component';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import Tabla from '../../../helpers_g/tabla';
import { ColumnMode } from  '../../../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';

interface Food {
  value: string;
  viewValue: string;
}
export interface DialogData {

}

@Component({
  selector: 'app-modificar-contrato.component',
  templateUrl: './modificar-contrato.component.html',
  styleUrls: ['./modificar-contrato.component.scss']
})
export class ModificarContratosComponent implements OnInit, AfterViewInit{

    constructor(
        @Inject(MAT_DIALOG_DATA) public data: any,
        //private modificar: ParametrizacionProductosClientesComponent,
        private service: ParametrizacionProductosClientesService,
        public dialog: MatDialog,
        private _snackBar: SnackBarService,
        public tabla: Tabla) { }

    ngOnInit(): void {
        console.log(`this.data`, this.data);
      this.actualizarContrato();
      this. actualizarPrecioPactado;
      this.listarVendedor();
      this.listadoProductosContrato();
      this.tabla.resizeTable(600);
    }

    editingRowIndex: number | null = null;
    showStep = "show";
    columnas:any = this.tabla.columnas;
    vendedores: any[] = [];
    vendedor: any;
    productos: any[] = [];
    producto: any;
    fechaInicial: any;
    fechaFinal: any;
    listarProductosContrato: any[] = [];
    tipobusquedaProducto: object = {};
    loading: boolean = false;
    listProducto: any = [];
    columnasProdutos:any = {...this.tabla.columnas};
    columnasLotes:any = {...this.tabla.columnas};
    @ViewChild('my_table_5', { static: false, read: ElementRef }) my_table_5: ElementRef;


    async borrarProductoContrato(){
      
    }

    async actualizarContrato(){
        let obj = {
            contrato_cliente_id: this.data.numero_contrato,
            nombre_vendedor: this.data.nombre_vendedor,
            valor_contrato: this.data.valor_contrato,
            dias_plazo: this.data.dias_plazo,
            porcentaje_genericos: this.data.porcentaje_genericos,
            porcentaje_marcas: this.data.porcentaje_marcas,
            porcentajes_insumos: this.data.porcentajes_insumos,
            descripcion: this.data.descripcion_contrato,
            condiciones_cliente: this.data.condiciones_cliente,
            saldo: this.data.saldo,
            usuario_id: this.data.usuario_id,
            observaciones: this.data.observaciones,
            tipo_id_vendedor: this.vendedor.tipo_id_vendedor,
            vendedor_id: this.vendedor.vendedor_id
          };
        let result = await this.service.post('actualizarContrato', obj)
        if(this._snackBar.valError(result)) return;
        this._snackBar.open('El contrato se ha actualizado correctamente.');
        console.log("Actualizar ...............", obj);
    }



    async listarVendedor(){
        let vendedores = await this.service.get('listarVendedor', {});
        this.vendedores = vendedores.payload;
        if(this.data.vendedor_id){
            let vendedor = {tipo_id_vendedor: this.data.tipo_id_vendedor, vendedor_id: this.data.vendedor_id, descripcion: this.data.nombre_vendedor}
            this.vendedor = vendedor;
        }
    }

    async buscarProducto(event){
        this.loading = true;
        var obj = {
            tipobusqueda: this.tipobusquedaProducto['value'],
            filtroBusqueda: this.producto
          }

          this.listProducto = await this.service.post('buscarProducto', obj);
          console.log("buscar producto >>>>>>>>>> ", this.listProducto);
          this.loading = false;
          //this.inicializarTabla('productos')
    }

    asignar(campo:string, $event, padre = undefined){
        if(padre){
          this[padre][campo] = $event;
        }else {
          this[campo] = $event;
        }
    }

    obtenerFecha(type: String, event: any) {
        let fecha = event;
        this.fechaInicial = (type == 'I') ? fecha : this.data.fecha_inicio;
        this.fechaFinal = (type == 'F') ? fecha : this.fechaFinal;
        console.log("Fecha inicio .................", this.fechaInicial);
      }

      async listadoProductosContrato() {
        let contratoId = this.data.numero_contrato;
        let productos = await this.service.get('listadoProductosContrato', { contratoId });
        this.listarProductosContrato = productos.response.map(producto => {
          let precio = parseFloat(producto.precio_pactado);
          producto.precio_pactado = precio % 1 === 0 ? precio.toFixed(0) : precio.toFixed(2);
          return producto;
        });
        if (this.data.numero_contrato) {
          let producto = { contrato_cliente_id: this.data.contrato_cliente_id };
          this.producto = producto;
          await this.inicializarTablaProducto();
        }
        this.tabla.resizeTable(600);
      }
    
    
      async actualizarPrecioPactado(row: any) {
        let obj = {
          contrato_cliente_id: row.contrato_cliente_id,
          codigo_producto: row.codigo_producto,
          precio_pactado: parseFloat(row.precio_pactado)  
        };
    
        let result = await this.service.post('actualizarPrecioPactado', obj);
        if (this._snackBar.valError(result)) return;
        this._snackBar.open('El valor ha sido actualizado');
      }

      async removeProduct(row: any){
        let obj = {
          contrato_cliente_id: row.contrato_cliente_id,
          codigo_producto: row.codigo_producto
        };

        let result = await this.service.post('removeProduct', obj)
        if (this._snackBar.valError(result)) return;
        this._snackBar.open('El producto fue eliminado con exito')
      }

      inicializarTablaProducto() {
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', porcent: 8},
            {name: 'Descripcion', prop: 'nombre_producto', porcent: 28},
            {name: 'Autorizacion', prop: 'requiere_autorizacion', porcent: 10},
            {name: 'Ultima Compra', prop: 'costo_ultima_compra', porcent: 10},
            {name: 'Precio Venta', prop: 'precio_pactado', porcent: 10},
            {name: 'Justificacion', prop: 'justificacion', porcent: 12},
            {name: 'Actualizar', porcent: 7},
            {name: 'Borrar', porcent: 6},
        ];
        this.columnas.cols = [...columns];
    //}
      }

      ngAfterViewInit(): void {
        const item = this.my_table_5.nativeElement;
        new ResizeObserver((entries) => {
            this.columnas.cols = this.tabla.responseTabla(this.columnas.cols, entries);
        }).observe(item);
        }


        formatNumber(value: number): string {
          return value.toLocaleString('es-ES', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
        }
      
        onBlurPrecioPactado(row: any, index: number): void {
          row.precio_pactado = parseFloat(row.precio_pactado).toFixed(2);
          this.editingRowIndex = null;
        }
      
        isEditing(index: number): boolean {
          return this.editingRowIndex === index;
        }
      
        enableEditing(index: number): void {
          this.editingRowIndex = index;
        }

}
