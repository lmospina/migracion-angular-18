import { Component, OnInit, Inject } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AsignarPedidosClientesService } from '../../../../../services/pedidos/asignar-pedidos/asignar-pedidos-clientes/asignar-pedidos-clientes.service';


@Component({
  selector: 'app-asignar-pedido',
  templateUrl: './asignar-pedido.component.html',
  styleUrls: ['./asignar-pedido.component.scss']
})
export class AsignarPedidoComponent implements OnInit {

    reponsable: any;

    constructor(
        public dialogRef: MatDialogRef<AsignarPedidoComponent>,
            @Inject(MAT_DIALOG_DATA) public data: any,
        private service: AsignarPedidosClientesService,
    ) {
        console.log('data :::::::::::::::::::::::::::::', data);
    }

    ngOnInit(): void {

    }


    async realizarAsignacion(){

        if(this.data.pedidosSeleccionados.length && this.reponsable.operario_id){
            let pedidos = this.data.pedidosSeleccionados.map(item => item.numero_pedido);
            let response = await this.service.post('asignarResponsable', {
                pedidos,
                estadoPedido: '1',
                responsableId: this.reponsable.operario_id
            });

        }

    }

    /**
      * +Descripcion: asgina un valor a una variable de la clase, (usualmente se usa en onchange para campos difrerentes a inputs)
      * @param {campo} string : nombre de la variable a la cual se le va a asignar el valor
      * @param {event} event : el evento para poder obtener el valor
      * @param {padre} string : en caso de que le variable este dentro de un objecto en este cmapo se envia el nombre del objeto
      * @returns {void}
    */
    asignar(campo:string, $event, padre = undefined){
        if(padre){
        this[padre][campo] = $event;
        }else {
        this[campo] = $event;
        }
    }

}
