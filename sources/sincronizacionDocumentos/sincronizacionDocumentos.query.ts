
import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';

class Query {

    Error: Error;
    Glb: Global;
    knex: any = knex;

    constructor() {
        this.Error = new Error();
        this.Glb = new Global();
    }


    async parametrizacionCabeceraFi(obj, transaccion=null)
    {
        let encabezado = {};
        let sqlTomarInfoConcepto = `
            (SELECT xa.*, xc.descripcion, xc.centro_costo, xc.centro_utilidad, xc.linea_costo FROM fac_facturas_conceptos as xa
            INNER JOIN fac_facturas_conceptos_dc as xb
            ON xa.fac_factura_concepto_id = xb.fac_factura_concepto_id
            and xa.empresa_id = '${obj.empresa_id}'
            and xa.prefijo = '${obj.prefijo}'
            and xa.factura_fiscal = ${obj.factura_fiscal}       

            INNER JOIN conceptos_caja_conceptos as xc
            ON xb.concepto_id = xc.concepto_id

            AND xb.grupo_concepto = xc.grupo_concepto
            AND xb.empresa_id = xc.empresa_id limit 1) as xconc ON 1 = 1
        `;


        if (obj.tipoLogsWs == 'Proveedores') {
            sqlTomarInfoConcepto = `
            (SELECT NULL::text as centro_utilidad,
                NULL::text as centro_costo,
                NULL::text as linea_costo
                ) as xconc ON 1 = 1
            `
        }

        const query = knex.select([
            'b.parametrizacion_ws_fi_servicio_id',
            'b.nombre',
            'b.estadoencabezado',
            'b.tipotercero',
            'b.plazotercero',
            'b.numeroradicacion',
            'b.coddocumentoencabezado',
            'b.observacionencabezado',
            'c.empresa_fi_id as codempresa',
            knex.raw(`COALESCE(xconc.centro_utilidad, c.centro_utilidad_fi_id) as codcentroutilidadasiento`),
            knex.raw(`COALESCE(xconc.centro_costo, c.centro_costo_fi_id) as codcentrocostoasiento`),
            knex.raw(`COALESCE(xconc.linea_costo, c.linea_costo_fi_id) as codlineacostoasiento`)
        ])

            .from('parametrizacion_ws_fi_servicios as b')
            .innerJoin('parametrizacion_ws_fi_bodegas as c', function () {
                this.on('c.empresa_id', knex.raw("'" + obj.empresaId + "'"))
                    .on('c.centro_utilidad_id', knex.raw("'" + obj.centroId + "'"))
                    .on('c.bodega_id', /*G.knex.raw((obj.prefijo_recepcion === 'ICC') ? `'06'` :*/ knex.raw("'" + obj.bodegaId + "'"))
            })
            .leftJoin(knex.raw(sqlTomarInfoConcepto))
            .where('b.parametrizacion_ws_fi_servicio_id', obj.parametrizacion);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de parametrizacionCabeceraFi ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontró la parametrizacion de la cabecera para sincronizar con el Fi.', null, null, transaccion);

        

    }
   
    async listarCuentasDetalle(obj, transaccion = null) {

        const cuentasSimples = !!(('cuenta_simple' in obj) && obj.cuenta_simple);


        if (cuentasSimples) {
            return this.listarCuentasSimples(obj); // ni en el viejo funciono y no se que querian hacer, preguntar despues
        } else {

            let sqlTomarInfoConcepto = `
                (SELECT xa.*, xc.descripcion, xc.centro_costo, xc.centro_utilidad, xc.linea_costo FROM fac_facturas_conceptos as xa

                        INNER JOIN fac_facturas_conceptos_dc as xb
                        ON xa.fac_factura_concepto_id = xb.fac_factura_concepto_id
                        and xa.empresa_id = '${obj.empresa_id}'
                        and xa.prefijo = '${obj.prefijo}'
                        and xa.factura_fiscal = ${obj.factura_fiscal}

                        INNER JOIN conceptos_caja_conceptos as xc
                        ON xb.concepto_id = xc.concepto_id

                        AND xb.grupo_concepto = xc.grupo_concepto
                        AND xb.empresa_id = xc.empresa_id limit 1) as xconc ON 1 = 1
                `;

            if (obj.tipoLogsWs == 'Proveedores') {
                sqlTomarInfoConcepto = `
                    (SELECT NULL::text as centro_utilidad,
                        NULL::text as centro_costo,
                        NULL::text as linea_costo
                        ) as xconc ON 1 = 1
                    `
            }


            const query = knex.select([
                'doc_cu.cuenta',
                'doc_cu.sw_cuenta',
                'doc_cu.id_tercero_asiento',
                'doc_cu.observacion_asiento',
                'doc_cu.cuenta_categoria as categoria_id',
                'tipos_cate.categoria_descripcion as categoriadescripcion',
                'tipos_cate.categoria_id2 as categoria_id2',
                'tipos_cate.porcentaje as categoria_porcentaje',
                'servi_prefijo.parametrizacion_ws_fi_servicio_id as parametrizacion_ws_fi',
                'bode.empresa_fi_id',

                knex.raw(`COALESCE(xconc.centro_utilidad, bode.centro_utilidad_fi_id) as centro_utilidad_asiento`),
                knex.raw(`COALESCE(xconc.centro_costo, bode.centro_costo_fi_id) as centro_costos_asientos`),
                knex.raw(`COALESCE(xconc.linea_costo, bode.linea_costo_fi_id) as cod_linea_costo_asiento`),
                knex.raw(`CASE WHEN (SELECT cuenta FROM parametrizacion_ws_fi_cuentas as sub WHERE sub.empresa_id = '${obj.empresaId}' AND sub.centro_id = '${obj.centroId}' AND sub.bodega_id = '${obj.bodegaId}' AND sub.prefijo = '${obj.prefijo}' LIMIT 1) IS NULL THEN FALSE ELSE TRUE END AS estado`)])

                .from('parametrizacion_ws_fi_cuentas as doc_cu')
                .innerJoin('parametrizacion_ws_fi_cuentas_categorias as tipos_cate', 'doc_cu.cuenta_categoria', 'tipos_cate.categoria_id')
                .innerJoin('parametrizacion_ws_fi_servicios_prefijo as servi_prefijo', 'servi_prefijo.parametrizacion_ws_fi_prefijo', 'doc_cu.prefijo')

                .innerJoin('parametrizacion_ws_fi_bodegas as bode', function () {
                    this.on('bode.empresa_id', 'doc_cu.empresa_id')
                        .on('bode.centro_utilidad_id', 'doc_cu.centro_id')
                        .on('bode.bodega_id', 'doc_cu.bodega_id')
                })
                .leftJoin(knex.raw(sqlTomarInfoConcepto))
                .where('doc_cu.prefijo', obj.prefijo)
                .andWhere('doc_cu.empresa_id', obj.empresaId)
                .andWhere('doc_cu.centro_id', obj.centroId)
                .andWhere('doc_cu.bodega_id', obj.bodegaId)
                .andWhere('doc_cu.tipo_parametrizacion', knex.raw(obj.tipoParametrizacion))
                .orderBy('doc_cu.cuenta_categoria', 'asc');



            if (transaccion) query.transacting(transaccion);
            console.log("Query de listarCuentasDetalle ->   ", query.toString());
            let result = await this.Glb.builderSelectResponse(query, true, transaccion);
            // return this.Glb.query({ result, transaccion });
            return this.Glb.checkQueryAll(result, `Error al consultar las cuentas del tipo de documento: ${obj.prefijo}.`, null, null, transaccion);
        }





    }

    async listarCuentasSimples(obj, transaccion=null)
    {

        var query = await knex.select([
            knex.raw('NULL as cuenta'),
            knex.raw('NULL as sw_cuenta'),
            knex.raw('NULL as doc_cu.id_tercero_asiento'),
            knex.raw('NULL as doc_cu.observacion_asiento'),
            knex.raw('NULL as doc_cu.cuenta_categoria as categoria_id'),
            knex.raw('NULL as tipos_cate.categoria_descripcion as categoriadescripcion'),
            knex.raw('NULL as tipos_cate.categoria_id2 as categoria_id2'),
            knex.raw('NULL as tipos_cate.porcentaje as categoria_porcentaje'),
            knex.raw('NULL as servi_prefijo.parametrizacion_ws_fi_servicio_id as parametrizacion_ws_fi'),
            'bode.empresa_fi_id',
            'bode.centro_utilidad_fi_id as centro_utilidad_asiento',
            'bode.centro_costo_fi_id as centro_costos_asientos',
            'bode.linea_costo_fi_id as cod_linea_costo_asiento',
            knex.raw('NULL as estado')
        ])
        .from('parametrizacion_ws_fi_bodegas')
                .where('empresa_id', obj.empresaId)
                .andWhere('centro_id', obj.centroId)
                .andWhere('bodega_id', obj.bodegaId);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de listarCuentasDetalle ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontró la parametrizacion de la cabecera para sincronizar con el Fi.', null, null, transaccion);

    }


    async insertLogsWs(obj, transaccion=null)
    {

        var query =null;

        if (obj.tipoLogsWs === 'Proveedores') {
            query = knex('logs_facturacion_proveedores_ws_fi')
                    .insert({
                        codigo_proveedor_id: obj.proveedor_id,
                        numero_factura: obj.factura_fiscal,
                        mensaje: obj.mensaje,
                        estado: obj.estado,
                        xml_enviado: obj.xmlEnviado,
                        xml_recibido: obj.xmlRecibido
                        //prefijo_nota: obj.prefijo_nota,
                        //numero_nota: obj.numero_nota
                    });
            
        } 
        else if (obj.tipoLogsWs === 'Clientes') {
            query = knex('logs_facturacion_clientes_ws_fi')
            .insert({
                prefijo: obj.prefijo,
                factura_fiscal: obj.factura_fiscal,
                mensaje: obj.mensaje,
                xml_enviado: obj.xmlEnviado,
                xml_recibido: obj.xmlRecibido,
                estado: obj.estado,
                empresa_id: obj.empresaId
            });
        }



        if (transaccion) query.transacting(transaccion);
        console.log("Query de insertLogsWs ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("resultado en >>>>>> ", result);
        
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontró la parametrizacion de la cabecera para sincronizar con el Fi.', null, null, transaccion);

    }

    async validar_variable_sincronizar(obj, transaccion=null)
    {

        var sql = `select * from system_modulos_variables where  variable = 'varibale_sincronizar_FI' ;`

        var query = knex.raw(sql);


        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        
        return this.Glb.checkQueryAll(result, 'No se encontró la parametrizacion de la cabecera para sincronizar con el Fi.', null, null, transaccion);

    }

    
   

}

export default Query;