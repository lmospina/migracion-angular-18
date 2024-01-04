import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ParametrizacionProductosClientesComponent } from '../parametrizacion-productos-clientes/parametrizacion-productos-clientes.component';
import { ParametrizacionProductosClientesService } from '../../../services/parametrizacion/parametrizacion-productos-clientes/parametrizacion-productos-clientes.service';
import Tabla from '../../../helpers_g/tabla';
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
export class ModificarContratosComponent implements OnInit {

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
      this.listarVendedor();
      this.listadoProductosContrato();
    }

    showStep = "show";
    columnas:any = this.tabla.columnas;
    vendedores: any[] = [];
    vendedor: any;
    productos: any[] = [];
    producto: any;
    fechaInicial: any;
    fechaFinal: any;
    listarProductosContrato: any[] = [];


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
       // console.log("Actualizar ...............", obj);
    }

    async listarVendedor(){
        let vendedores = await this.service.get('listarVendedor', {});
        this.vendedores = vendedores.payload;
        if(this.data.vendedor_id){
            let vendedor = {tipo_id_vendedor: this.data.tipo_id_vendedor, vendedor_id: this.data.vendedor_id, descripcion: this.data.nombre_vendedor}
            this.vendedor = vendedor;            
        }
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
      
      async listadoProductosContrato(){
        let contraroId = this.data.numero_contrato;
        let productos = await this.service.get('listadoProductosContrato', {contraroId});
        this.listarProductosContrato = productos.payload;
        if(this.data.numero_contrato){
            let producto = {contrato_cliente_id: this.data.contrato_cliente_id}
            this.producto = producto;  
            await this.inicializarTablaProducto();          
        }
        
      }

      inicializarTablaProducto() {
        let width = 150;
        let columns:any = [
            {name: 'Codigo', prop: 'codigo_producto', width: 150},
            {name: 'Descripcion', prop: 'nombre_producto', width: 500},
            {name: 'Autorizacion', prop: 'requiere_autorizacion', width: 100},
            {name: 'Costo Ultima Compra', prop: 'costo_ultima_compra', width: 150},
            {name: 'Precio Venta', prop: 'precio_pactado', width: 150},
            {name: 'Justificacion', prop: 'justificacion', width: 250},
            {name: 'Actualizar', width: 100},
            {name: 'Borrar', width: 100},
        ];
        this.columnas.cols = columns;
    //}
      }
}
