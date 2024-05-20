import knex from '../../config/db_connection'
import Global from '../../global_helpers/global.helpers'
import Sttgs from '../../lib/Settings'
import Cnts from '../../lib/Constants'

function MayusPrimera(string){
    return string.charAt(0).toUpperCase() + string.slice(1);
}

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
            // console.log("temporalEncabezado insert Query ---------------------------------- ", this.Glb.sql(query));
            let result = await this.Glb.builderSelectResponse(query, true);
            
            let temporal2 = await this.buscarTemporalEncabezado(obj)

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
        temporalG.subtotalString = obj.number_money(String(temporalG.subtotal));
        temporalG.iva_total = parseFloat(temporalG.iva_total);
        temporalG.iva_totalString = obj.number_money(String(temporalG.iva_total));
        temporalG.valor_factura = parseFloat(temporalG.valor_factura);
        temporalG.valor_facturaString = obj.number_money(String(temporalG.valor_factura));
        temporalG.valor_descuento = parseFloat(temporalG.valor_descuento);
        temporalG.valor_descuentoString = obj.number_money(String(temporalG.valor_descuento));
        temporalG.saldo = parseFloat(temporalG.saldo);
        temporalG.saldoString = obj.number_money(String(temporalG.saldo));
        temporalG.totalSaldo = temporalG.saldo - temporalG.valor_descuento;
        temporalG.totalSaldoString = obj.number_money(String(temporalG.totalSaldo));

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

        console.log("buscarTemporalEncabezado Query ---------------------------------- ", this.Glb.sql(query));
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

        // console.log("temporalDetalle Query ---------------------------------- ", this.Glb.sql(query));
        let resultado = await this.Glb.builderSelectResponse(query , true);
        
        let response = {
            all: [],
            bajaCosto: [],
            subeCosto: [],
            totalBajaCosto: 0,
            totalSubeCosto: 0,
        };

        if (resultado.payload.length > 0) {
            let tipoNota;
            let totalConceptos = 0;
            resultado.payload.forEach(element => {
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
                delete element.tipo_nota;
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

    async ParametrosNota(obj:any){
        var query = knex.select([
            'a.empresa_id',
            'a.documento_id_credito',
            'a.documento_id_debito',
            'b.prefijo as prefijo_credito',
            'b.numeracion as numeracion_credito',
            'b.descripcion as descripcion_credito',
            'c.prefijo as prefijo_debito',
            'c.numeracion as numeracion_debito',
            'c.descripcion as descripcion_debito'
        ])
            .from('inv_notas_facturas_parametros as a')
            .innerJoin('documentos as b', function () {
                this.on('a.documento_id_credito', 'b.documento_id')
                    .on('a.empresa_id', 'b.empresa_id')
            })
            .innerJoin('documentos as c', function () {
                this.on('a.documento_id_debito', 'c.documento_id')
                    .on('a.empresa_id', 'c.empresa_id')
            })
            .where({
                'a.empresa_id': obj.empresaId,
                'a.modulo': obj.modulo
            });

        // console.log("ParametrosNota Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async conceptosGenerales(){
        var query = knex.select([
            'codigo_concepto_general as codigo',
            'descripcion_concepto_general as descripcion'
        ])
            .from('glosas_concepto_general').orderBy('codigo_concepto_general');

        // console.log("conceptosGenerales Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        return this.Glb.checkQueryAll(result);
    }

    async conceptosEspecificos(obj:any){
        var query = knex('glosas_concepto_general_especifico as a')
            .select([
                'b.codigo_concepto_especifico as codigo',
                'descripcion_concepto_especifico as descripcion'
            ])
            .innerJoin('glosas_concepto_especifico as b', 'a.codigo_concepto_especifico', 'b.codigo_concepto_especifico')
            .where('a.codigo_concepto_general', obj.conceptoGeneral)
            .orderBy('b.codigo_concepto_especifico');

        // console.log("conceptosEspecificos Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        result.payload.forEach(element => {
            element.descripcion = element.descripcion.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
        });
        return this.Glb.checkQueryAll(result);
    }

    async facturaDetalle(obj:any, temporales, conceptosEspecificos){
        let filtro = '1 = 1 ';
        let busqueda;

        if (obj.productoCodigo) {
            filtro += "and c.codigo_producto = '" + obj.productoCodigo + "' ";
        }
        if (obj.productoDescripcion) {
            filtro += "and c.descripcion ILIKE '%" + obj.productoDescripcion + "%' ";
        }

        var query = knex.select([
            'a.codigo_producto',
            knex.raw('sum(a.cantidad) as cantidad'),
            knex.raw('sum(a.cantidad_devuelta) as cantidad_devuelta'),
            knex.raw('AVG(a.valor) as valor'),
            knex.raw('AVG(a.porc_iva) as porc_iva'),
            'a.codigo_proveedor_id',
            'a.numero_factura',
            knex.raw('fc_descripcion_producto(a.codigo_producto) as descripcion'),
            knex.raw("CASE WHEN (b.codigo_producto IS NOT NULL) THEN 'disabled checked' ELSE ' ' END as checkbox")
        ]).from('inv_facturas_proveedores_d as a')
            .leftJoin('inv_notas_facturas_proveedor_d_tmp as b', function () {
                this.on('a.numero_factura', 'b.numero_factura')
                    .on('a.codigo_producto', 'b.codigo_producto')
                    .on('a.codigo_proveedor_id', 'b.codigo_proveedor_id')
            })
            .leftJoin('inventarios_productos as c', 'a.codigo_producto', 'c.codigo_producto')
            .where('a.numero_factura', obj.facturaNumero)
            .andWhere('a.codigo_proveedor_id', obj.proveedorId)
            .andWhere(knex.raw(filtro))
            .groupBy([
                'a.codigo_producto',
                'a.codigo_proveedor_id',
                'a.numero_factura',
                'b.codigo_producto'
            ]);

        // console.log("facturaDetalle Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);

        if (result.payload.length > 0) {
            result.payload.forEach(element => {
                element.cantidad = parseFloat(element.cantidad);
                element.cantidadString = element.cantidad.toLocaleString('de-DE').replace(/(,)/g, ".");
                element.valor = parseFloat(element.valor);
                element.valorString = obj.number_money(String(element.valor));
                element.valorTotal = (element.valor * (element.cantidad - element.cantidad_devuelta));
                element.valorTotalString = obj.number_money(String(element.valorTotal));
                element.porc_iva = parseFloat(element.porc_iva);
                element.hidden = false;
                element.conceptoGeneralId = obj.conceptoGeneralDefaultCod;
                element.conceptoGeneralTitulo = obj.conceptoGeneralDefaultNombre;
                element.conceptoGeneralNombre = obj.conceptoGeneralDefaultNombre;
                element.conceptoEspecificoId = obj.conceptoEspecificoDefaultCod;
                element.conceptoEspecificoTitulo = obj.conceptoEspecificoDefaultNombre;
                element.conceptoEspecificoNombre = obj.conceptoEspecificoDefaultNombre;
                element.conceptosEspecificos = conceptosEspecificos;
                element.mayorValor = true;

                if (Array.isArray(temporales)) {
                    busqueda = temporales.find(temporal => temporal.codigo === element.codigo_producto);
                    if (busqueda !== undefined) {
                        element.hidden = true;
                    }
                } else {
                    console.log('No existen temporales!');
                }
            });
            return this.Glb.checkQueryAll(result);
        } else {
            throw 'Detalle no encontrado!';
        }
    }

    async ParametrosRetencion(obj:any, temporal){
        var filtro = 'anio = TO_CHAR(NOW(),\'YYYY\') ';

        if (obj.anioRetencion) {
            filtro = "anio = '" + obj.anioRetencion;
        }

        var query = knex('vnts_bases_retenciones')
            .select()
            .where('estado', '1')
            .andWhere('empresa_id', obj.empresaId)
            .andWhere(knex.raw(filtro));

        // console.log("ParametrosRetencion Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);

        if (result.payload.length == 1) {
            var retenciones = result.payload[0];
            retenciones.retencionFuente = 0.00;
            retenciones.retencionIca = 0.00;
            retenciones.retencionIva = 0.00;

            if (retenciones.sw_rtf === '2' || retenciones.sw_rtf === '3') {
                if (temporal.subtotal >= retenciones.base_rtf) {
                    retenciones.retencionFuente = temporal.subtotal * (temporal.porc_rtf / 100);
                }
            }
            if (retenciones.sw_ica === '2' || retenciones.sw_ica === '3') {
                if (temporal.subtotal >= retenciones.base_ica) {
                    retenciones.retencionIca = temporal.subtotal * (temporal.porc_ica / 1000);
                }
            }
            if (retenciones.sw_reteiva === '2' || retenciones.sw_reteiva === '3') {
                if (temporal.subtotal >= retenciones.base_reteiva) {
                    retenciones.retencionIva = temporal.iva_total * (temporal.porc_rtiva / 100);
                }
            }
            retenciones.retencionFuenteString = obj.number_money(String(retenciones.retencionFuente));
            retenciones.retencionIcaString = obj.number_money(String(retenciones.retencionIca));
            retenciones.retencionIvaString = obj.number_money(String(retenciones.retencionIva));
            return retenciones
        } else if (result.length > 1) {
            throw 'Demasiados parametros de retencion!!';
        } else {
            throw 'No existen parametros de retencion!!';
        }
    }

    async guardarTemporalDetalle(obj: any, transaccion = null){

        obj.forEach(element => {
            element.sube_baja_costo = '1'
            element.mayorValor = element.mayorValor ? '1' : '0';
        });

        let query = knex('inv_notas_facturas_proveedor_d_tmp').insert(obj.map(detalle => {
            return {
                codigo_proveedor_id: detalle.codigo_proveedor_id,
                numero_factura: detalle.numero_factura,
                empresa_id: detalle.empresaId,
                usuario_id: detalle.usuarioId,
                codigo_producto: detalle.codigo_producto,
                cantidad: detalle.cantidad,
                concepto: detalle.CGeneral.codigo,
                concepto_especifico: detalle.CEspecifico.codigo,
                valor_concepto: detalle.valorConcepto,
                observacion: detalle.observacion,
                nota_mayor_valor: detalle.mayorValor,
                valor: detalle.valor,
                porc_iva: detalle.porc_iva,
                sube_baja_costo: detalle.sube_baja_costo
            }
        }))

        if (transaccion) 
            query.transacting(transaccion)
        // console.log("guardarTemporalDetalle Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar el detalle temporal.', null, null, transaccion)
    }

    async eliminarProductoTemporal(obj: any, transaccion = null){
        var query = knex('inv_notas_facturas_proveedor_d_tmp')
            .where('codigo_producto', obj.codigo)
            .andWhere('codigo_proveedor_id', obj.proveedorId)
            .andWhere('numero_factura', obj.facturaNumero)
            .del();

        if (transaccion) 
            query.transacting(transaccion)
        // console.log("eliminarProductoTemporal Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al eliminar el producto temporal.', null, null, transaccion)
    }

    async insertNotaProveedor(nota: any, transaccion = null){ //Inserta la cabecera se puede hacer normal
        let query = knex(nota.tabla)
            .insert({
                documento_id: nota.documentoId,
                prefijo: nota.prefijo,
                numero: nota.numeracion,
                empresa_id: nota.parametros.empresa_id,
                codigo_proveedor_id: nota.encabezado.codigo_proveedor_id,
                usuario_id: nota.encabezado.usuario_id,
                numero_factura: nota.encabezado.factura_proveedor,
                valor_nota: nota.valorNota
            });
        
        if (transaccion) 
            query.transacting(transaccion)
        // console.log("eliminarProductoTemporal Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        return await this.Glb.checkQueryAll(result, 'Se ha presentado un error al insertar cabecera nota proveedor.', null, null, transaccion)
    }

    async insertNotaProveedorDetalle(nota: any, transaccion = null){ // Validar de que forma realizar este insert del detalle con update
        let nuevoCosto = 0;
        nota.items.forEach(item => {
            nuevoCosto = item.valor - (item.valorConcepto / item.cantidad);
            item['nuevoCosto'] = nuevoCosto
        });

        let query1 = knex(nota.tablaDetalle).insert(nota.items.map(item => {
            return {
                item_id: knex.raw('DEFAULT'),
                empresa_id: nota.encabezado.empresa_id,
                prefijo: nota.prefijo,
                numero: nota.numeracion,
                cantidad: item.cantidad,
                porc_iva: item.porcIva,
                codigo_producto: item.codigo,
                valor_concepto: item.valorConcepto,
                valor_unitario: item.valor,
                concepto: item.conceptoGeneralId.trim(),
                concepto_especifico: item.conceptoEspecificoId.trim(),
                observacion: item.observacion,
                sube_baja_costo: item.subeBajaCosto
            }
        }))

        if (transaccion) 
            query1.transacting(transaccion)

        // console.log("insertNotaProveedorDetalle Query ---------------------------------- ", this.Glb.sql(query));
        let result1 = await this.Glb.builderSelectResponse(query1, true, transaccion)
        await this.Glb.checkQueryAll(result1, 'Se ha presentado un error al insertar el detalle de la nota proveedor', null, null, transaccion)

        let lengthDatos = nota.items.length
        let count = 0
        let item: any
        
        while (count < lengthDatos) {
            let llave = Object.keys(nota.items)[count];
            item = nota.items[llave];
            count++

            let query2 = knex('inventarios')
            .where('empresa_id', nota.parametros.empresa_id)
            .andWhere('codigo_producto', item.codigo)
            .update({
                costo: item.nuevoCosto,
                costo_ultima_compra: item.nuevoCosto
            })

            if (transaccion) 
                query2.transacting(transaccion)

            // console.log("insertNotaProveedorDetalle update Query ---------------------------------- ", this.Glb.sql(query2));
            let result2 = await this.Glb.builderSelectResponse(query2, true, transaccion)
            await this.Glb.checkQueryAll(result2, 'Se ha presentado un error al actualizar el costo y codto_inventario', null, null, transaccion)
        }

        return        
    }

    async updateFacturasProveedores(nota: any, transaccion = null){ // Validar de que forma realizar este update ya que son varios
        const saldo = knex.raw(`(saldo ${nota.signo} ${nota.valorNota})`);
        const valorNotasKey = knex.raw(`valor_notas_${nota.tipoNota}`);
        const valorNotasValue = knex.raw(`(valor_notas_${nota.tipoNota} + ${nota.valorNota})`);
        let objUpdate = {
            saldo: saldo,
            [valorNotasKey]: valorNotasValue
        };
    
        let query1 = knex('inv_facturas_proveedores')
            .update(objUpdate)
            .where('codigo_proveedor_id', nota.encabezado.codigo_proveedor_id)
            .andWhere('numero_factura', nota.encabezado.factura_proveedor);

        if (transaccion) 
            query1.transacting(transaccion)

        // console.log("updateFacturasProveedores1 Query ---------------------------------- ", this.Glb.sql(query));
        let result1 = await this.Glb.builderSelectResponse(query1, true, transaccion)
        await this.Glb.checkQueryAll(result1, 'Se ha presentado un error al actualizar inv_facturas_proveedores', null, null, transaccion)
    
        let filtro = knex.raw('saldo <= 0');
        let objUpdate2 = {sw_estado: '2'};

        const updateEstado = knex('inv_facturas_proveedores')
            .update(objUpdate2)
            .where('codigo_proveedor_id', nota.encabezado.codigo_proveedor_id)
            .andWhere('numero_factura', nota.encabezado.factura_proveedor)
            .andWhere(filtro);

        if (transaccion) 
            query1.transacting(transaccion)

        // console.log("updateFacturasProveedores2 Query ---------------------------------- ", this.Glb.sql(query));
        let result2 = await this.Glb.builderSelectResponse(query1, true, transaccion)
        await this.Glb.checkQueryAll(result2, 'Se ha presentado un error al actualizar inv_facturas_proveedores', null, null, transaccion)

        return
    }

    async updateDocumentos(nota: any, transaccion = null){ //este se puede hacer de forma normal
        let query = knex('documentos')
        .update('numeracion', knex.raw('numeracion+1'))
        .where('empresa_id', nota.encabezado.empresa_id)
        .andWhere('documento_id', nota.documentoId);

        if (transaccion) 
            query.transacting(transaccion)

        // console.log("updateDocumentos Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true, transaccion)
        await this.Glb.checkQueryAll(result, 'Se ha presentado un error al actualizar documentos', null, null, transaccion)

        return
    }

    async eliminarProductosTemporal(nota: any, transaccion = null){ // este diria que se puede normal de igual forma validar como realiza este delete
        let query = knex('inv_notas_facturas_proveedor_d_tmp')
            .where('numero_factura', nota.encabezado.factura_proveedor)
            .andWhere('codigo_proveedor_id', nota.encabezado.codigo_proveedor_id)
            .del();

        if (transaccion) 
            query.transacting(transaccion)

        // console.log("eliminarProductosTemporal Query ---------------------------------- ", this.Glb.sql(query));
        let result2 = await this.Glb.builderSelectResponse(query, true, transaccion)
        await this.Glb.checkQueryAll(result2)

        return
    }

    async verNotasFactura(obj: any){

        let notas;// = []

        const inner = knex.select([
                'x.codigo_proveedor_id',
                'x.numero_factura',
                knex.raw('SUM(((x.valor/((x.porc_iva/100)+1))*x.cantidad)) as subtotal'),
                knex.raw('SUM(((x.valor-(x.valor/((x.porc_iva/100)+1)))*x.cantidad)) as iva_total'),
                knex.raw('SUM((x.valor * x.cantidad)) as total')
            ])
            .from('inv_facturas_proveedores_d as x')
            .where('x.numero_factura', obj.facturaNumero)
            .andWhere('x.codigo_proveedor_id', obj.proveedorId)
            .groupBy(['x.codigo_proveedor_id', 'x.numero_factura']).as('f');

        let query = knex.select([
                'a.empresa_id',
                'a.prefijo',
                'a.numero',
                'a.numero_factura',
                'a.codigo_proveedor_id',
                knex.raw("TO_CHAR(a.fecha_registro,'DD/MM/YYYY HH24:MI:SS') as fecha_registro"),
                'a.valor_nota as valor_nota_con_iva',
                'a.valor_nota',
                'b.descripcion as tipo_documento',
                'd.tipo_id_tercero',
                'd.tercero_id',
                'd.nombre_tercero',
                'e.usuario as usuario',
                'f.subtotal',
                'f.iva_total',
                'f.total',
                'g.porc_rtf',
                'g.porc_ica',
                'g.porc_rtiva',
                'a.nota_url as url',
                'a.nota_url2 as url2',
                knex.raw("TO_CHAR(g.fecha_registro,'YYYY') as anio_factura"),
                'detalle.item_id',
                'detalle.codigo_producto',
                'detalle.concepto',
                'detalle.valor_concepto',
                'detalle.concepto_especifico',
                'detalle.cantidad',
                'detalle.valor_unitario as valor_con_iva',
                knex.raw('detalle.valor_unitario - ((detalle.valor_unitario * detalle.porc_iva) / 100) as valor_unitario'),
                'detalle.observacion',
                'detalle.porc_iva',
                'detalle.sube_baja_costo'
            ])
            .from(`${obj.tabla} as a`)
            .leftJoin(`${obj.tabla}_d as detalle`, function () {
                this.on('a.empresa_id', 'detalle.empresa_id')
                    .on('a.prefijo', 'detalle.prefijo')
                    .on('a.numero', 'detalle.numero')
            })
            .leftJoin('documentos as b', function () {
                this.on('a.empresa_id', 'b.empresa_id')
                    .on('a.documento_id', 'b.documento_id')
            })
            .leftJoin('terceros_proveedores as c',  function () {
                this.on( 'a.codigo_proveedor_id', 'c.codigo_proveedor_id')
                .on(knex.raw("c.empresa_id = '" + obj.empresaId+"'"))
                
            })
            .leftJoin('terceros as d', function () {
                this.on('c.tipo_id_tercero', 'd.tipo_id_tercero')
                    .on('c.tercero_id', 'd.tercero_id')
                    
            })
            .leftJoin('system_usuarios as e', 'a.usuario_id', 'e.usuario_id')
            .leftJoin(inner, function () {
                this.on('a.numero_factura', 'f.numero_factura')
                    .on('a.codigo_proveedor_id', 'f.codigo_proveedor_id')
            })
            .leftJoin('inv_facturas_proveedores as g', function () {
                this.on('a.numero_factura', 'g.numero_factura')
                    .on('a.codigo_proveedor_id', 'g.codigo_proveedor_id')
            })
            .where('a.numero_factura', obj.facturaNumero)
            .andWhere('a.codigo_proveedor_id', obj.proveedorId);

        // console.log("verNotasFactura Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query , true);
        let resultado = await this.Glb.checkQueryAll(result);
        let resultDetalle = await this.recorrerNotas(obj, resultado)
        notas = resultDetalle
        return notas
    }

    async recorrerNotas(obj: any, notas: any){
        let lengthDatos = notas.length
        let count = 0
        let nota: any
        
        while (count < lengthDatos) {
            let llave = Object.keys(notas)[count];
            nota = notas[llave];
            count++

            nota.documento = nota.prefijo + '-' + nota.numero;
            nota.tipoDoc = nota.tipo_documento;
            nota.tercero = nota.tipo_id_tercero + '-' + nota.tercero_id + ' ' + nota.nombre_tercero;
            nota.fechaRegistro = nota.fecha_registro;
            nota.valorNota = parseFloat(nota.valor_nota);
            nota.valorNotaSinIva = parseFloat(nota.valor_nota);
            nota.valorNotaString = obj.number_money(String(nota.valorNota));
            nota.usuario = nota.usuario.toLowerCase();
            nota.Usuario = nota.usuario.toUpperCase();
            nota.tabla = obj.tabla;
            obj.prefijo = nota.prefijo;
            obj.numero = nota.numero;

            let result = await this.verNotasFacturaDetalle(obj)
            nota.detalle = result

            if(count == lengthDatos){
                return notas
            }
        }
    }

    async verNotasFacturaDetalle(obj: any){
        let query = knex.select([
                knex.raw('a.*'),
                knex.raw(`CASE WHEN a.porc_iva = 0 THEN a.valor_unitario ELSE a.valor_unitario /  ('1.' || replace(a.porc_iva::text, '.',''))::double precision END as valor_unitario`),
                knex.raw('fc_descripcion_producto(codigo_producto) as descripcion'),
                'b.descripcion_concepto_general as concepto_general',
                'c.descripcion_concepto_especifico as concepto_especifico',
                knex.raw(`(((a.valor_concepto	)/((a.porc_iva/100)+1))/a.cantidad) as valor_unit`),
                knex.raw(`(a.valor_concepto/a.cantidad) as valor_unit_iva`),
                knex.raw(`((a.valor_concepto/a.cantidad)-(((a.valor_concepto)/((a.porc_iva/100)+1))/a.cantidad)) as iva_unitario`),
                knex.raw(`((((a.valor_concepto)/((a.porc_iva/100)+1))/a.cantidad)*a.cantidad) as valor_total_1`),
                knex.raw(`(((a.valor_concepto/a.cantidad)-(((a.valor_concepto)/((a.porc_iva/100)+1))/a.cantidad))*a.cantidad) as iva_total`),
            ])
            .from(`${obj.tabla}_d as a`)
            .innerJoin('glosas_concepto_general as b', 'a.concepto', 'b.codigo_concepto_general')
            .innerJoin('glosas_concepto_especifico as c', 'a.concepto_especifico', 'c.codigo_concepto_especifico')
            .where('a.empresa_id', obj.empresaId)
            .andWhere('a.prefijo', obj.prefijo)
            .andWhere('a.numero', obj.numero);

        let result = await this.Glb.builderSelectResponse(query , true);
        let resultado = await this.Glb.checkQueryAll(result);

        if (resultado.length > 0) {
            resultado.forEach(detalle => {
                detalle.valorConcepto = parseFloat(detalle.valor_concepto);
                detalle.cantidad = parseFloat(detalle.cantidad);
                detalle.valorConceptoString = obj.number_money(String(parseFloat(detalle.valor_concepto)));
                detalle.valorUnitario = parseFloat(detalle.valor_unit);
                detalle.valorUnitarioString = obj.number_money(String(parseFloat(detalle.valor_unit)));
                detalle.conceptoUnidad = parseFloat(detalle.valor_unit_iva);
                detalle.conceptoUnidadString = obj.number_money(String(detalle.conceptoUnidad));
                detalle.concepto_general = MayusPrimera(detalle.concepto_general.toLowerCase());
                detalle.concepto_especifico = MayusPrimera(detalle.concepto_especifico.toLowerCase());
            });
        }

        return resultado
    }

    async verNotasDevolucion(obj: any){
        let sql = `select
            a.empresa_id,
            a.prefijo,
            a.numero,
            a.numero_factura,
            a.codigo_proveedor_id,
            --f.fecha_registro as fechaRegistro,
            TO_CHAR(f.fecha_registro,'DD/MM/YYYY HH24:MI:SS') as fechaRegistro,
            b.descripcion as tipoDoc,
            d.tipo_id_tercero,
            d.tercero_id,
            d.nombre_tercero,
            e.usuario,
            a.prefijo||'-'||a.numero as documento,
            d.tipo_id_tercero||'-'||d.tercero_id||' '||d.nombre_tercero as tercero,
            f.observacion 
            from
            inv_bodegas_movimiento_devolucion_proveedor as a
            JOIN inv_bodegas_movimiento as f ON (a.empresa_id = f.empresa_id)
            and (a.prefijo = f.prefijo)
            and (a.numero = f.numero)
            JOIN documentos as b ON (f.empresa_id = b.empresa_id)
            and (f.documento_id = b.documento_id)
            JOIN terceros_proveedores as c ON (a.codigo_proveedor_id = c.codigo_proveedor_id)
            JOIN terceros as d ON (c.tipo_id_tercero = d.tipo_id_tercero)
            and (c.tercero_id = d.tercero_id)
            JOIN system_usuarios as e ON(e.usuario_id = f.usuario_id)
            where
            a.numero_factura = '${obj.facturaNumero}'
            and a.codigo_proveedor_id = '${obj.proveedorId}'`

        let query =  knex.raw(sql)
        // console.log("verNotasDevolucion Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true)
        return this.Glb.checkQueryAll(result)
    }

    async recorrerNotasDevolucion(obj: any, notas: any){
        let lengthDatos = notas.length
        let count = 0
        let nota: any
        
        while (count < lengthDatos) {
            let llave = Object.keys(notas)[count];
            nota = notas[llave];
            count++

            nota.documento = nota.prefijo + '-' + nota.numero;
            nota.tipoDoc = nota.documento;
            nota.tercero = nota.tipo_id_tercero + '-' + nota.tercero_id + ' ' + nota.nombre_tercero;
            nota.fechaRegistro = nota.fecha_registro;
            nota.usuario = nota.usuario.toLowerCase();
            nota.Usuario = nota.usuario.toUpperCase();
            obj.prefijo = nota.prefijo;
            obj.numero = nota.numero;

            let result = await this.verNotasFacturaDetalle(obj)
            nota.detalle = result

            if(count == lengthDatos){
                return notas
            }
        }
    }
    
}

export default notasProveedoresQuery