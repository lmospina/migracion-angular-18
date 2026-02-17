import { Component, OnInit } from '@angular/core';
import Tabla from '../../../helpers_g/tabla';
import Form from '../../../helpers_g/form';
import { SnackBarService } from '../../../services/snackBar/snack-bar.service';
import  { NgDialogAnimationService }  from '../../../services/dialog.service';
import { RotulosService } from '../../../services/pedidos/rotulos/rotulos.service';
import { GenerarRotuloComponent } from './generar-rotulo/generar-rotulo.component';

@Component({
  selector: 'app-rotulos',
  templateUrl: './rotulos.component.html',
  styleUrls: ['./rotulos.component.scss']
})

export class RotulosComponent implements OnInit {
    tipoDespacho:boolean = false;
    config  = {ctrl: this};
    clientes: any[] = [];
    documentos: any[] = [];
    cliente:any = {};
    farmacia: any = {};
    centroUtilidad: any = {};
    bodega: any = {};
    docs: any[] = [];
    documentoBusqueda:any = {};
    terminoBusqueda:string = '';
    sedeId:string = '';
    columnas:any = {...this.tabla.columnas};
    empresas:Array<any> = [];
    centrosUtilidad: any[] = [];
    bodegas: any[] = [];

    constructor(
        private srvc: RotulosService,
        public dialog: NgDialogAnimationService,
        public form: Form,
        private _snackBar: SnackBarService,
        public tabla: Tabla) { }


    ngOnInit(): void {
        this.obtenerEmpresas();
        this.obtenerDocumentosDespacho();
        this.inicializarTabla();
    }


    /**
      * Descripcion: funcion encargada de settear los campos de la tabla
      * @returns {void}
    */
     inicializarTabla() {
        // let width = 150;
        let columns:any = [
            {name: 'Tercero', prop: 'descripcion' , width: 500},
            {name: 'Prefijo', prop: 'prefijo' , width: 200},
            {name: 'Documento', prop: 'documento', width: 200},
            {name: 'Numero', prop: 'documentos', width: 400},
            {name: 'Opciones', width: 100},
        ];
        this.columnas.cols = columns;
    }



    /**
      * +Descripcion: funcion que es llamada al buscar documentos ya sea mediante enter o click en el icono de buscar
      * @param {event} event : el evento para poder identificar si es which que se requiere y obtener el valor
      * @returns {void}
    */
    async buscadorDocumentos(event: any) {
        console.log('Entro ::::::::::::::');
        if (this.form.enterOrNoButton(event.which))
            await this.agregarDocumento();
    }

    async obtenerClientes(terminoBusqueda){
        let response = await this.srvc.get('listarClientes',{terminoBusqueda});
        if(this._snackBar.valError(response)) return [];
        return this.form.validacionTercerosClientes(response.payload)
    }


    async obtenerDocumentosDespacho(){
        let response = await this.srvc.get('consultarDocumentosUsuario',{tipoDocumento: 'E008'});
        if(this._snackBar.valError(response)) return [];
        this.documentos = response.payload;
    }

    deshabilitar(item){
        return item.tipo_bloqueo_id != '1' || item.estado_contrato != '1';
    }

    async agregarDocumento(){
        console.log('this.sedeId ::::::::::::::::::::::', this.sedeId);
        if(!(this.terminoBusqueda.trim()) || !this.documentoBusqueda?.prefijo || (this.tipoDespacho && !this.bodega?.bodega_id) || (!this.tipoDespacho && !this.cliente?.tercero_id)){
            this._snackBar.open('LLene la información del fornulario por favor', 'w');
            return;
        }
        let documentos = this.terminoBusqueda + '';
        let doc = this.terminoBusqueda + '';
        let msg = '';
        documentos = documentos.replace(/[^0-9,]/g, '');
        documentos = documentos.replace(/^\,+|\,+$/g, '');
        documentos = documentos.replace(/[\,]{2,}/g, ',');
        let spt = documentos.split(',');
        msg += doc.length != documentos.length ? 'Se corrigieron los documentos por favor verificar.' : '';
        this.terminoBusqueda = documentos;
        if(!msg){
            //Elimina repetidos texto
            var seen = {};
            spt.forEach(function(item) { seen[item] = true; });
            // this.terminoBusqueda = Object.keys(seen).join(',');
            //verifica que no esten repetidos
            var tmpDocs =  [];
            this.docs.forEach(item => {
                if(item.prefijo == this.documentoBusqueda.prefijo)
                    tmpDocs = tmpDocs.concat(item.documentos);
            })
            if(tmpDocs.length){
                var rept = spt.filter(item => {
                    return (tmpDocs.filter(_item=> item == _item ).length > 0)
                })
                msg += rept.length > 0 ? 'Se encontr' + (rept.length == 1 ? 'o repetido el ' : 'aron repedtidos los ') + this.documentoBusqueda.prefijo + ': ' + rept.join(',') : '';
            }
        }
        if(msg)
            this._snackBar.open(msg, 'w');
        else {
            let fields:any = {
                documentos: spt,
                docs: this.terminoBusqueda,
                prefijo: this.documentoBusqueda.prefijo,
                documento: this.documentoBusqueda.descripcion,
                tipoDespacho: this.tipoDespacho,
            }
            console.log('this.cliente.tipo_id_tercero :::::::::::::::',this.tipoDespacho,  this.cliente.tipo_id_tercero);

            if(this.tipoDespacho == true)
                fields = {...fields, empresa: this.farmacia.empresa_id, centroUtilidad: this.centroUtilidad.centro_utilidad_id, bodega: this.bodega.bodega_id,};
            else
                fields = {...fields, tipoIdTercero: this.cliente.tipo_id_tercero, terceroId: this.cliente.tercero_id, descripcion: this.cliente.nombre_tercero};
            this.srvc.comunicacionesService.showLoader();
            let response = await this.srvc.post('verificarDocumentos', fields);
            this.srvc.comunicacionesService.hideLoader();
            if(this._snackBar.valError(response)) return;
            let result = response.payload;
            fields['pedidoId'] = result[0]?.pedido_id
            let sedes = {};
            let empresas = {};
            //Verifica que los encontrados sean igual al numero de enviados
            if(result.length == spt.length){
                result.forEach(function(item) { sedes[item.sede_id ? `${item.tipo_id_sede}-${item.sede_id}` : null] = true; });
                console.log('sedes ::::::::::::::::::::::::::::::', sedes);
                result.forEach(function(item) { empresas[item.empresa_id ? item.empresa_id : null] = true; });
                if(Object.keys(sedes).length != 1 || (this.sedeId ? this.sedeId != Object.keys(sedes)[0] : false)){
                    this._snackBar.open('los documentos no pertencen a la misma sede.', 'w');
                } else if (Object.keys(empresas).length != 1 || (this.srvc.emp.empresa_id != Object.keys(empresas)[0])) {
                    this._snackBar.open('los documentos no pertencen a la misma empresa.', 'w');
                } else {
                    if(!this.tipoDespacho){
                        this.sedeId = this.sedeId || (Object.keys(sedes)[0] == 'null' ? null : Object.keys(sedes)[0]);
                        fields.sedeId = this.sedeId;
                    }
                    
                    this.docs = [...this.docs, fields]
                    console.log('this.this.docs:::::::::::', this.docs);
                    // this.inicializarTabla();
                    this.terminoBusqueda = '';


                }
                console.log('this.sedeId ::::::::::::::::::::::', this.sedeId);

            } else if(spt.length > result.length) {
                let faltantes = spt.filter(item => {
                    return (result.filter(_item => { return item == _item.numero }).length == 0)
                })
                result.forEach(function(item) { seen[item] = true; });
                this._snackBar.open('No se ' + (faltantes.length == 1 ? 'encontro el ': 'encontraron los ') + this.documentoBusqueda.prefijo + ': ' + faltantes.join(','), 'w');
            }


        }

    }

    async obtenerEmpresas(){
        let empresas = await this.srvc.comunicacionesService.obtenerTodasLasEmpresas();
        console.log('empresas ::::::::::::::::::::::::::::::::', empresas);
        if(this._snackBar.valError(empresas)) return [];
        this.empresas = empresas.payload;
    }

    async obtenerCentroUtilidad(empresa){
        console.log('empresa**************', empresa);
        this.centrosUtilidad = [];
        this.bodegas = [];
        let centros = await this.srvc.comunicacionesService.ReqObtenerCentrosUtilidadEmpresa(empresa.empresa_id);
        console.log('centros ::::::::::::::::::::::::::::::::', centros);
        if(this._snackBar.valError(centros)) return [];
        this.centrosUtilidad = centros.payload;
        this.centroUtilidad = undefined;
        this.bodega = undefined;
    }

    async obtenerBodegas(centroUtilidad){
        this.bodegas = []
        let bodegas = await this.srvc.comunicacionesService.obtenerBodegasCentrosUtilidadEmpresa({empresa: this.farmacia.empresa_id, centroUtilidad: centroUtilidad.centro_utilidad_id, renovarToken: false});
        this.bodegas = bodegas.payload;
        this.bodega = undefined;
    }

    async eliminar(idx){
        this.docs.splice(idx,1);
        if(this.docs.length == 0)
            this.sedeId = null;
    }


    /**
      * Descripcion: Abre el modal con el cual se va a hacer la justificación del pendiente
      * @returns {void}
    */
    async generarRotulo(){
        if(!this.documentoBusqueda?.prefijo || (this.tipoDespacho && !this.bodega?.bodega_id) || (!this.tipoDespacho && !this.cliente?.tercero_id) || !this.docs.length){
            this._snackBar.open('LLene la información del formulario por favor', 'w');
        } else {
            let data:any = {
                docs: this.docs,
                empresaOrigen: this.srvc.emp,
                tipoDespacho: this.tipoDespacho,
            };
            if(this.tipoDespacho == true)
                data = {...data, empresa: this.farmacia.empresa_id, centroUtilidad: this.centroUtilidad.centro_utilidad_id, bodega: this.bodega.bodega_id};
            else
                data = {...data, tipoIdTercero: this.cliente.tipo_id_tercero, terceroId: this.cliente.tercero_id, descripcion: this.cliente.nombre_tercero};
            let dialogRef =  this.dialog.open(GenerarRotuloComponent, {
                data,
                height: 'auto', width: '60%', panelClass:'icon-outside', animation: { to: 'bottom' }, disableClose: true
            });
            dialogRef.afterClosed().subscribe(async result => {
                if(result == true)
                    this.clear();
            })
        }
    }


    clear(){
        this.tipoDespacho = false;
        this.cliente = {};
        this.farmacia = {};
        this.centroUtilidad = {};
        this.bodega = {};
        this.documentoBusqueda = {};
        this.terminoBusqueda = '';
        this.sedeId = '';
        this.docs = [];
    }





    asignar(campo:string, $event, padre = undefined){
        if(padre) this[padre][campo] = $event;
        else this[campo] = $event;
    }

    // buscadorDocumentos()

}
