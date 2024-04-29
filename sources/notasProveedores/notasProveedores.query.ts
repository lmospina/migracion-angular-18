import knex from '../../config/db_connection'
import Global from '../../global_helpers/global.helpers'
import Sttgs from '../../lib/Settings'
import Cnts from '../../lib/Constants'

class notasProveedoresQuery {

    Glb: Global
    knex: any = knex

    constructor() {
        this.Glb = new Global()
    }

    async listarNotasProveedor(obj: any){
        var contarFiltros = 0;
        let tablaNotas = 'inv_notas_debito_proveedor';
        if (obj.tipo_nota && obj.tipo_nota === 'NCD') {
            tablaNotas = 'inv_notas_credito_proveedor';
        }

        var query = knex.select([
            "c.tipo_id_tercero as documentoTipo",
            "c.tercero_id as documentoId",
            knex.raw("c.tipo_id_tercero || '-' || c.tercero_id AS documento"),
            "c.nombre_tercero as proveedorNombre",
            "b.codigo_proveedor_id as proveedorId",
            "a.numero_factura as facturaNumero",
            "a.observaciones as facturaObservacion",
            knex.raw("TO_CHAR(a.fecha_registro, 'DD/MM/YYYY HH24:MI:SS') as fecha"),
            "a.valor_factura as facturaValor",
            "a.saldo as facturaSaldo"
        ])
        .from('inv_facturas_proveedores as a')
        .leftJoin('terceros_proveedores as b',  function () {            
            this.on('a.codigo_proveedor_id', 'b.codigo_proveedor_id')
            .on(knex.raw("b.empresa_id = '" + obj.empresaId+"'"))
        })
        .leftJoin('terceros as c', function () {
            this.on('b.tipo_id_tercero', '=', 'c.tipo_id_tercero')
                .on('b.tercero_id', '=', 'c.tercero_id')
                // .on('b.empresa_id', '=', 'c.empresa_id')
        })
        .leftJoin(`${tablaNotas} as d`, 'a.numero_factura', 'd.numero_factura')
        .where('a.saldo', '>', '0')
        .andWhere('a.empresa_id', obj.empresaId)
        .andWhere(function () {
            if (obj.tipo_documento) {
                contarFiltros++;
                this.where('c.tipo_id_tercero', obj.tipo_documento);
            }
            if (obj.numero_documento) {
                contarFiltros++;
                this.where('c.tercero_id', obj.numero_documento);
            }
            if (obj.nombre) {
                contarFiltros++;
                this.where("c.nombre_tercero", "ILIKE", "%" + obj.nombre + "%");
            }
            if (obj.factura) {
                contarFiltros++;
                this.where("a.numero_factura", "ILIKE", "%" + obj.factura + "%");
            }
            if (obj.tipo_nota) {
                contarFiltros++;
                this.where("d.prefijo", obj.tipo_nota);
            }
            if (obj.numero_nota) {
                contarFiltros++;
                this.where('d.numero', obj.numero_nota);
            }

            if (contarFiltros === 0) {
                this.where(false);
            }
        });

        // console.log("listarNotasProveedor Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async temporalEncabezado(obj:any, transaccion = null){

        let temporalG

        let temporal1 = await this.buscarTemporalEncabezado(obj)

        if (temporal1.length == 0) {
            var query = knex('inv_notas_facturas_proveedor_tmp')
                .insert({
                    codigo_proveedor_id: obj.proveedorId,
                    factura_proveedor: obj.facturaNumero,
                    empresa_id: obj.empresaId,
                    usuario_id: obj.usuarioId
                });
            // if (transaccion)
            //     query.transacting(transaccion);
            console.log("temporalEncabezado insert Query ---------------------------------- ", this.Glb.sql(query));
            let result = await this.Glb.builderSelectResponse(query, true);
            
            let temporal2 = await this.buscarTemporalEncabezado(obj)

            console.log("temporal2 ----------------------- ", temporal2);
            

            if (temporal2.length == 1) {
                temporalG = temporal2[0];
            } else if (temporal2.length > 1) {
                throw 'Demasiados temporales! total temporales: ' + temporal2.length;
            } else {
                throw 'Error al crear';
            }
        } else if (temporal1.length === 1) {
            temporalG = temporal1[0];
        } else if (temporal1.length > 1) {
            throw 'Demasiados temporales! total temporales: ' + temporal1.length;
        }

        temporalG.subtotal = parseFloat(temporalG.subtotal);
        // temporalG.subtotalString = obj.number_money(String(temporalG.subtotal));
        temporalG.iva_total = parseFloat(temporalG.iva_total);
        // temporalG.iva_totalString = obj.number_money(String(temporalG.iva_total));
        temporalG.valor_factura = parseFloat(temporalG.valor_factura);
        // temporalG.valor_facturaString = obj.number_money(String(temporalG.valor_factura));
        temporalG.valor_descuento = parseFloat(temporalG.valor_descuento);
        // temporalG.valor_descuentoString = obj.number_money(String(temporalG.valor_descuento));
        temporalG.saldo = parseFloat(temporalG.saldo);
        // temporalG.saldoString = obj.number_money(String(temporalG.saldo));
        temporalG.totalSaldo = temporalG.saldo - temporalG.valor_descuento;
        // temporalG.totalSaldoString = obj.number_money(String(temporalG.totalSaldo));

        return temporalG
    }

    async buscarTemporalEncabezado(obj:any){
        var join = knex.column([
            'x.codigo_proveedor_id',
            'x.numero_factura',
            knex.raw('SUM(((x.valor/((x.porc_iva/100)+1))*x.cantidad)) as subtotal'),
            knex.raw('SUM(((x.valor-(x.valor/((x.porc_iva/100)+1)))*x.cantidad)) as iva_total'),
            knex.raw('SUM((x.valor * x.cantidad)) as total')])
            .from('inv_facturas_proveedores_d as x')
            .where('x.numero_factura', obj.facturaNumero)
            .andWhere('x.codigo_proveedor_id', obj.proveedorId)
            .groupBy(['x.codigo_proveedor_id', 'x.numero_factura'])
            .as('f');
    
        var query = knex.select([
            "a.factura_proveedor",
            "a.codigo_proveedor_id",
            "a.empresa_id",
            "a.fecha_registro",
            "a.usuario_id",
            "c.tipo_id_tercero",
            "c.tercero_id",
            "c.nombre_tercero",
            "d.usuario",
            "e.saldo",
            "e.valor_factura",
            "e.valor_descuento",
            "e.porc_rtf",
            "e.porc_ica",
            "e.porc_rtiva",
            "f.subtotal",
            "f.iva_total",
            "f.total",
            knex.raw('TO_CHAR(e.fecha_registro,\'YYYY\') as anio_factura')
        ])
            .from('inv_notas_facturas_proveedor_tmp as a')
            .leftJoin('terceros_proveedores as b', function () {
                this.on('a.codigo_proveedor_id', 'b.codigo_proveedor_id')
                .on(knex.raw("b.empresa_id = '" + obj.empresaId+"'"))
                
            })
            .leftJoin('terceros as c', function () {
                this.on('b.tipo_id_tercero', 'c.tipo_id_tercero')
                    .on('b.tercero_id', 'c.tercero_id')
            })
            .leftJoin('system_usuarios as d', 'a.usuario_id', 'd.usuario_id')
            .leftJoin('inv_facturas_proveedores as e', function () {
                this.on('a.factura_proveedor', 'e.numero_factura')
                    .on('a.codigo_proveedor_id', 'e.codigo_proveedor_id')
            })
            .leftJoin(join, function () {
                this.on('e.numero_factura', 'f.numero_factura')
                    .on('e.codigo_proveedor_id', 'f.codigo_proveedor_id')
            })
            .where('a.factura_proveedor', obj.facturaNumero)
            .andWhere('a.codigo_proveedor_id', obj.proveedorId);

        // console.log("buscarTemporalEncabezado Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async temporalDetalle(obj){
        var query = knex
            .select([
                'a.codigo_producto as codigo',
                knex.raw('fc_descripcion_producto(a.codigo_producto) as descripcionTitulo'),
                'a.numero_factura as facturaNumero',
                'a.codigo_proveedor_id as proveedorId',
                'a.valor_concepto as valorConcepto',
                'a.cantidad as cantidad',
                'a.valor',
                'a.porc_iva as porcIva',
                knex.raw('((a.porc_iva/100)*a.valor_concepto) as iva'),
                'a.observacion',
                'a.nota_mayor_valor as notaMayorValor',
                'a.concepto as conceptoGeneralId',
                'a.concepto_especifico as conceptoEspecificoId',
                'c.descripcion_concepto_general as conceptoGeneral',
                'd.descripcion_concepto_especifico as conceptoEspecifico',
                'e.usuario',
                'a.sube_baja_costo as subeBajaCosto',
                knex.raw(
                    "CASE WHEN (a.nota_mayor_valor ='1')\n " +
                    "   THEN 'NOTA POR MAYOR VALOR'\n   ELSE 'NOTA POR MENOR VALOR'\n   END as tipo_nota,\n" +
                    "CASE WHEN (a.sube_baja_costo ='1') AND (a.nota_mayor_valor ='1')\n" +
                    "   THEN 'APLICA NOTA BAJA COSTO'\n " +
                    "WHEN (a.sube_baja_costo ='1') AND (a.nota_mayor_valor ='0')\n" +
                    "   THEN 'APLICA NOTA SUBE COSTO'\n ELSE 'NO APLICA NOTA SUBE/BAJA COSTO'\n END as operacion"
                )
            ])
            .from('inv_notas_facturas_proveedor_d_tmp as a')
            .innerJoin('glosas_concepto_general_especifico as b', function () {
                this.on('a.concepto_especifico', 'b.codigo_concepto_especifico')
                    .on('a.concepto', 'b.codigo_concepto_general')
            })
            .innerJoin('glosas_concepto_general as c', 'b.codigo_concepto_general', 'c.codigo_concepto_general')
            .innerJoin('glosas_concepto_especifico as d', 'b.codigo_concepto_especifico', 'd.codigo_concepto_especifico')
            .innerJoin('system_usuarios as e', 'a.usuario_id', 'e.usuario_id')
            .where('a.numero_factura', obj.facturaNumero)
            .andWhere('a.codigo_proveedor_id', obj.proveedorId)
            .orderBy('a.codigo_producto');

        // console.log("buscarTemporalEncabezado Query ---------------------------------- ", this.Glb.sql(query));
        let resultado = await this.Glb.builderSelectResponse(query , true);
        
        console.log("resultado -------------------------------- ", resultado);
        let response = {
            all: [],
            bajaCosto: [],
            subeCosto: [],
            totalBajaCosto: 0,
            totalSubeCosto: 0,
        };

        if (resultado.length > 0) {
            console.log("ingresa en el if ------------------------ ");
            let tipoNota;
            let totalConceptos = 0;
            resultado.forEach(element => {
                element.descripcionTitulo = element.descripciontitulo;
                delete element.descripciontitulo;
                if (element.descripcionTitulo.length > 25) {
                    element.descripcion = element.descripcionTitulo.substring(0, 25) + '...';
                } else {
                    element.descripcion = element.descripcionTitulo;
                }
                element.descripcionConCodigo = element.codigo + ' - ' + element.descripcionTitulo;
                element.cantidad = parseFloat(element.cantidad);
                element.cantidadString = element.cantidad.toLocaleString('de-DE').replace(/(,)/g, ".");
                element.iva = parseFloat(element.iva);
                element.ivaString = obj.number_money(String(element.iva));
                element.valorConIva = element.valor;
                element.valor = (element.porc_iva && parseFloat(element.porc_iva) > 0) ? parseFloat(element.valor) - element.valor * (element.porc_iva/100) : parseFloat(element.valor);
                element.valorString = obj.number_money(String(element.valor));
                element.valorConcepto = parseFloat(element.valorConcepto);
                element.valorConceptoString = obj.number_money(String(element.valorConcepto));
                element.valorConceptoUnitario = element.valorConcepto / element.cantidad;
                element.valorConceptoUnitarioString = obj.number_money(String(element.valorConceptoUnitario));
                element.tipoNota = element.tipo_nota;
                // delete element.tipo_nota;
                response.all.push(element);
                if (element.notaMayorValor === '1') {
                    response.bajaCosto.push(element);
                    response.totalBajaCosto += element.valorConcepto;
                } else {
                    response.subeCosto.push(element);
                    response.totalSubeCosto += element.valorConcepto;
                }
            })
        }

        return response
    }

}

export default notasProveedoresQuery