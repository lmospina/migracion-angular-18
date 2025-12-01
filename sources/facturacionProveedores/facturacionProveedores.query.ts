import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import knex from '../../config/db_connection';
import { format } from 'date-fns';
import { A } from '@angular/cdk/keycodes';
import Constants from '../../lib/Constants';

class Query {

    Glb: Global;
    Error: Error;
    knex: any = knex;
    Constants: any;

    constructor() {
        this.Glb = new Global();
        this.Error = new Error();
        this.Constants = Constants;
    }

    async consultarTerceroProveedor(obj){
        let sql = `select
                "b"."porcentaje_rtf",
                "b"."porcentaje_ica",
                "b"."porcentaje_reteiva",
                "b"."tercero_id",
                "b"."cxp_proveedor",
                "b"."sw_reteiva"
            from
                "terceros" as "a"
            inner join
                "terceros_proveedores" as "b"
                    on "a"."tercero_id" = "b"."tercero_id"
                    and "a"."tipo_id_tercero" = "b"."tipo_id_tercero"
                    and b.empresa_id = '${obj.empresa_id}'
            where
                (
                    "b"."codigo_proveedor_id" = '${obj.codigo_proveedor_id}'
                )`

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarTerceroProveedor Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async ingresarFacturaCabecera(obj, transaccion = null){
        var query = knex("inv_facturas_proveedores").insert({
        
            numero_factura: obj.numero_factura,
            empresa_id: obj.empresa_id,
            centro_utilidad: obj.centro_utilidad,
            bodega: obj.bodega,
            codigo_proveedor_id: obj.codigo_proveedor_id,
            observaciones: obj.observaciones,
            porc_ica: obj.porc_ica,
            porc_rtf: obj.porc_rtf,
            porc_rtiva: obj.porc_rtiva,
            valor_descuento: obj.valor_descuento,
            fecha_factura: obj.fecha_factura,
            fecha_radicacion_factura: obj.fecha_radicacion_factura,
            usuario_id: obj.usuario_id,
            fecha_vencimiento: obj.fecha_vencimiento
    
        });

        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("ingresarFacturaCabecera Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al insertar la cabecera de la factura.', null, null, transaccion);
    }

    async detalleRecepcionParcial(obj){
        var columnas = [
            "a.recepcion_parcial_id",
            "a.item_id",
            "a.codigo_producto",
            "a.cantidad",
            "a.valor",
            "a.porc_iva",
            "a.lote",
            "irp.prefijo",
            knex.raw("to_char(a.fecha_vencimiento,'DD/MM/YYYY') as fecha_vencimiento"),
            knex.raw("fc_descripcion_producto(a.codigo_producto) as descripcion")
        ];
    
        var query = knex.select(columnas)
                .from('inv_recepciones_parciales_d as a')
                .innerJoin('inv_recepciones_parciales as irp', function () {
                    this.on("a.recepcion_parcial_id", "irp.recepcion_parcial_id")
                })
                .where("a.recepcion_parcial_id", obj.recepcion_parcial_id)
                .orderBy("a.codigo_producto");

        // let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarTerceroProveedor Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }

    async ingresarFacturaDetalle(obj, transaccion = null){
        var query= knex("inv_facturas_proveedores_d").insert({
            codigo_producto: obj.codigo_producto,
            porc_iva: obj.porcentaje_gravamen,
            recepcion_parcial_id: obj.recepcion_parcial_id,
            cantidad: obj.cantidad,
            valor: obj.valor_unit,
            lote: obj.lote,
            fecha_vencimiento: obj.fecha_vencimiento,
            numero_factura: obj.numero_factura,
            codigo_proveedor_id: obj.codigo_proveedor_id
        });

        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("ingresarFacturaDetalle Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al insertar el detalle de la factura.', null, null, transaccion);
    }

    // async ingresar_factura_detalle(producto, fin, sql, transaccion = null){
    async ingresar_factura_detalle(productos, transaccion = null){

        console.log('productos ::::::::::::::::::::::::::::::::::', productos);
        // if (fin == false) {

        //     sql += `
        //     INSERT INTO
        //     inv_facturas_proveedores_d (
        //         codigo_producto,
        //         porc_iva,
        //         recepcion_parcial_id,
        //         cantidad,
        //         valor,
        //         lote,
        //         fecha_vencimiento,
        //         numero_factura,
        //         codigo_proveedor_id
        //     )
        // VALUES
        // (
        //     '${ producto.codigo_producto }',
        //     ${ producto.porc_iva },
        //    ' ${ producto.recepcion_parcial_id }',
        //     ${ producto.cantidad },
        //     ${ producto.valor },
        //     '${ producto.lote }',
        //     '${ producto.fecha_vencimiento }',
        //     '${ producto.numero_factura }',
        //     ${ producto.codigo_proveedor_id }
        // );\n`

        // // console.log("sql ====  ",sql);
        // return sql;
        
            
        // } else {
        //     const query = knex.raw(sql);

        //     if (transaccion) query.transacting(transaccion);
        //     console.log("\n\nQuery de ingresar_factura_detalle ->   ", query.toString());
        //     let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        //     return this.Glb.checkQueryAll(result, 'Error al insertar la factura detalle', null, null, transaccion);
        // }

        let productosInsert = [];
        productos.forEach(item => {
            productosInsert.push({
                codigo_producto: item.codigo_producto,
                porc_iva: item.porc_iva,
                recepcion_parcial_id: item.recepcion_parcial_id,
                cantidad: item.cantidad,
                valor: item.valor,
                lote: item.lote,
                fecha_vencimiento: item.fecha_vencimiento,
                numero_factura: item.numero_factura,
                codigo_proveedor_id: item.codigo_proveedor_id
            });
        });
        console.log('productosInsert ::::::::::::::::::::::::::::::::::', productosInsert);

        var query = knex("inv_facturas_proveedores_d").insert(productosInsert);
        if (transaccion) query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query ,true ,transaccion);
        return this.Glb.checkQueryAll(result, 'Error al insertar la factura detalle', null, null, transaccion);
        

    }

    async consultarFacturaProveedor(obj){
        console.log("obj en consultarFacturaProveedor >>>>>>>>>>> ", obj);
        
        var aux = (obj.codigo_proveedor_id !== undefined) 
        var columnas = [
    
            knex.raw(`(SELECT STRING_AGG (sub_consulta.prefijo_numero, ', ')
     
            FROM
            ( select
                    (irp.prefijo || ' - ' || irp.numero)AS prefijo_numero
                   from
                       inv_recepciones_parciales AS irp
                   inner join
                       inv_facturas_proveedores_d AS ifv
                           ON  ifv.recepcion_parcial_id = irp.recepcion_parcial_id
                   where
                       ifv.numero_factura  = a.numero_factura
                               group by 1
                                    ) as sub_consulta) as prefijo_numero_ingreso`),
            "a.numero_factura",
            "a.valor_factura",
            knex.raw(`COALESCE((c.mensaje), (SELECT mensaje FROM logs_facturacion_proveedores_ws_fi WHERE numero_factura = a.numero_factura LIMIT 1)) AS mensaje`),
            "b.nombre",
            "a.observaciones",
            knex.raw("COALESCE((c.estado), '1') AS estado"),
            "a.codigo_proveedor_id",
            "f.nombre_tercero", 
            "f.tercero_id",
            "f.tipo_id_tercero",
            "f.direccion",
            "g.razon_social",
            "g.tipo_id_tercero",
            "g.id",
            "a.empresa_id",
            "a.valor_descuento",
            knex.raw("a.porc_rtf as porcentajeRtf"),
            knex.raw("a.porc_ica as porcentajeIca"),
            knex.raw("a.porc_rtiva as porcentajeReteiva"),
            knex.raw("a.porc_cree as porcentajeCree"),
            knex.raw("g.direccion as direccion_empresa"),
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY') as anio_factura"),
            knex.raw("TO_CHAR(a.fecha_factura,'dd/mm/yy') as fecha_factura_n"),
            knex.raw("TO_CHAR(a.fecha_radicacion_factura,'dd/mm/yy') as fecha_radicacion_n"),
            knex.raw("to_char(a.fecha_registro,'dd-MM-yyyy') as fecha_registro"),
            knex.raw("to_char(a.fecha_vencimiento,'dd-MM-yyyy') as fecha_vencimiento"),
            knex.raw("(case when c.estado='0' then 'Sincronizado' else 'NO Sincronizado' end) as descripcion_estado"),
            knex.raw("(COALESCE(cpp.condiciones_entrega, 'SIN CONTRATO') || ' - ' || COALESCE(cpp.observaciones, '')) as condicion_comercial"),
    
            knex.raw(`	case 
            when  a.codigo_proveedor_id = 495 then 3.5 
            when  a.codigo_proveedor_id = 1681 then 2.5         
            else (
            CASE when
                regexp_replace(
                    trim(
                        substr(
                            trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),
                            strpos(
                                trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),' '
        
                            )
                        )
                    )
                    ,',','.'
                    ) IS NOT NULL AND
                    regexp_replace(
                    trim(
                        substr(
                            trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),
                            strpos(
                                trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),' '
        
                            )
                        )
                    )
                    ,',','.'
                    ) NOT SIMILAR TO '%[a-z,A-Z, ]%'
                THEN
                regexp_replace(
                    trim(
                        substr(
                            trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),
                            strpos(
                                trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),' '
        
                            )
                        )
                    )
                    ,',','.'
                    )::double precision 
                ELSE 0 END
           ) end as descuento`),
    
           knex.raw("COALESCE(nt.valor_nota, 0)::double precision  as valor_nota"),
           knex.raw("nt.prefijo as prefijo_nota"),
           knex.raw("nt.numero as numero_nota"),
           knex.raw("nt.nombre_tabla_cabecera as nombre_tabla_cabecera"),
           knex.raw("nt.nombre_tabla_detalle as nombre_tabla_detalle")
    
        ];
    
    
        
        var query = knex.select(columnas)
            .from('inv_facturas_proveedores as a')
            .innerJoin('system_usuarios as b', function() {
                this.on("a.usuario_id", "b.usuario_id");
            })
            .leftJoin(knex.raw(`(SELECT * FROM logs_facturacion_proveedores_ws_fi as logs WHERE 1 = CASE WHEN logs.estado = '0' THEN 1 END) as c`), function () {
                this.on('c.codigo_proveedor_id', 'a.codigo_proveedor_id')
                    .on('c.numero_factura', 'a.numero_factura');
            })        
            .innerJoin('terceros_proveedores as d', function() {
                this.on("d.codigo_proveedor_id", "a.codigo_proveedor_id")
                // this.on(knex.raw("d.empresa_id = '" + obj.empresaId+"'"));
                // ;
            })
            .innerJoin('terceros as f', function() {
                this.on("f.tipo_id_tercero", "d.tipo_id_tercero")
                    .on("f.tercero_id", "d.tercero_id");
                    // .on("f.empresa_id", "d.empresa_id");
            })
            .leftJoin(knex.raw(`contratacion_produc_proveedor as cpp`), function () {
                this.on("f.tipo_id_tercero", "cpp.tipo_id_tercero")
                    .on("f.tercero_id", "cpp.tercero_id")
                    .on("d.codigo_proveedor_id", "cpp.codigo_proveedor_id");
            })
    
    
            .leftJoin(knex.raw(`(select
                a.empresa_id,
                a.prefijo,
                a.numero,
                a.codigo_proveedor_id,
                a.numero_factura,
                a.valor_nota,
                'inv_notas_debito_proveedor' as nombre_tabla_cabecera,
                'inv_notas_debito_proveedor_d' as nombre_tabla_detalle
                from inv_notas_debito_proveedor a
                UNION
                select
                a.empresa_id,
                a.prefijo,
                a.numero,
                a.codigo_proveedor_id,
                a.numero_factura,
                a.valor_nota,
                'inv_notas_credito_proveedor' as nombre_tabla_cabecera,
                'inv_notas_credito_proveedor_d' as nombre_tabla_detalle
                from inv_notas_credito_proveedor a
                UNION
                SELECT ibmdp.empresa_id,
                ibmdp.prefijo,
                ibmdp.numero,
                ibmdp.codigo_proveedor_id,
                ibmdp.numero_factura,
                ibm.total_costo as valor_nota,
                'inv_bodegas_movimiento' as nombre_tabla_cabecera,
                'inv_bodegas_movimiento_d' as nombre_tabla_detalle
                    FROM inv_bodegas_movimiento_devolucion_proveedor as ibmdp
                    INNER JOIN inv_bodegas_movimiento as ibm
                        ON ibmdp.prefijo = ibm.prefijo and ibmdp.numero = ibm.numero and ibm.empresa_id = '${obj.empresa_id}'
                ) as nt`), function(){
                this.on('nt.codigo_proveedor_id','a.codigo_proveedor_id')
                    .on('nt.numero_factura','a.numero_factura')
            })
    
    
            .innerJoin('empresas as g', function() {
                this.on("a.empresa_id", "g.empresa_id");
            })
            .orderBy("a.fecha_registro", "desc")        
            .where(function() {
    
                if (obj.fechaInicio !== '' && (obj.filtro.tipo !== 'Factura')) {
                    this.andWhere(knex.raw("a.fecha_registro::date  >= '" + obj.fechaInicio + "' "));
                }
                if (obj.fechaFin !== '' && (obj.filtro.tipo !== 'Factura')) {
                    this.andWhere(knex.raw("a.fecha_registro::date  <= '" + obj.fechaFin + "' "));
                }
                if ((obj.filtro.tipo === 'Nombre') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("f.nombre_tercero ilike " + " '%" + obj.terminoBusqueda + "%'"));
                }        
                if ((obj.filtro.tipo === 'Factura') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("a.numero_factura = '" + obj.terminoBusqueda+"'"));
                }        
                if ((obj.filtro.tipo !== 'Nombre' && obj.filtro.tipo !== 'Factura') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("f.tercero_id  ilike " +  " '%" + obj.terminoBusqueda + "%'"))
                        .andWhere(knex.raw("f.tipo_id_tercero = '"+obj.filtro.tipo+"'"));
                }
                if (obj.codigo_proveedor_id !== undefined) {
                    this.andWhere("a.codigo_proveedor_id",obj.codigo_proveedor_id);
                }
                if (obj.numero_factura !== undefined) {
        //            this.andWhere("a.numero_factura",obj.numero_factura)
                    this.andWhere(knex.raw("a.numero_factura = '"+obj.numero_factura+"'"));
                }
            })
            .andWhere('a.empresa_id', obj.empresaId);

        // let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarFacturaProveedor Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }


    async consultarFacturaProveedorUnico(obj){
        console.log("obj en consultarFacturaProveedor >>>>>>>>>>> ", obj);
        
        var aux = (obj.codigo_proveedor_id !== undefined) 
        var columnas = [
    
            knex.raw(`(SELECT STRING_AGG (sub_consulta.prefijo_numero, ', ')
     
            FROM
            ( select
                    (irp.prefijo || ' - ' || irp.numero)AS prefijo_numero
                   from
                       inv_recepciones_parciales AS irp
                   inner join
                       inv_facturas_proveedores_d AS ifv
                           ON  ifv.recepcion_parcial_id = irp.recepcion_parcial_id
                   where
                       ifv.numero_factura  = a.numero_factura
                               group by 1
                                    ) as sub_consulta) as prefijo_numero_ingreso`),
            "a.numero_factura",
            "a.valor_factura",
            knex.raw(`COALESCE((c.mensaje), (SELECT mensaje FROM logs_facturacion_proveedores_ws_fi WHERE numero_factura = a.numero_factura LIMIT 1)) AS mensaje`),
            "b.nombre",
            "a.observaciones",
            knex.raw("COALESCE((c.estado), '1') AS estado"),
            "a.codigo_proveedor_id",
            "f.nombre_tercero", 
            "f.tercero_id",
            "f.tipo_id_tercero",
            "f.direccion",
            "g.razon_social",
            "g.tipo_id_tercero",
            "g.id",
            "a.empresa_id",
            "a.valor_descuento",
            knex.raw("a.porc_rtf as porcentajeRtf"),
            knex.raw("a.porc_ica as porcentajeIca"),
            knex.raw("a.porc_rtiva as porcentajeReteiva"),
            knex.raw("a.porc_cree as porcentajeCree"),
            knex.raw("g.direccion as direccion_empresa"),
            knex.raw("TO_CHAR(a.fecha_registro,'YYYY') as anio_factura"),
            knex.raw("TO_CHAR(a.fecha_factura,'dd/mm/yy') as fecha_factura_n"),
            knex.raw("TO_CHAR(a.fecha_radicacion_factura,'dd/mm/yy') as fecha_radicacion_n"),
            knex.raw("to_char(a.fecha_registro,'dd-MM-yyyy') as fecha_registro"),
            knex.raw("to_char(a.fecha_vencimiento,'dd-MM-yyyy') as fecha_vencimiento"),
            knex.raw("(case when c.estado='0' then 'Sincronizado' else 'NO Sincronizado' end) as descripcion_estado"),
            knex.raw("(COALESCE(cpp.condiciones_entrega, 'SIN CONTRATO') || ' - ' || COALESCE(cpp.observaciones, '')) as condicion_comercial"),
    
            knex.raw(`	case 
            when  a.codigo_proveedor_id = 495 then 3.5 
            when  a.codigo_proveedor_id = 1681 then 2.5         
            else (
            CASE when
                regexp_replace(
                    trim(
                        substr(
                            trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),
                            strpos(
                                trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),' '
        
                            )
                        )
                    )
                    ,',','.'
                    ) IS NOT NULL AND
                    regexp_replace(
                    trim(
                        substr(
                            trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),
                            strpos(
                                trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),' '
        
                            )
                        )
                    )
                    ,',','.'
                    ) NOT SIMILAR TO '%[a-z,A-Z, ]%'
                THEN
                regexp_replace(
                    trim(
                        substr(
                            trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),
                            strpos(
                                trim(regexp_replace(       
                                    (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
                                )),' '
        
                            )
                        )
                    )
                    ,',','.'
                    )::double precision 
                ELSE 0 END
           ) end as descuento`),
    
           knex.raw("sum(coalesce(nt.valor_nota, 0)) :: double precision as valor_nota")
        //    knex.raw("nt.prefijo as prefijo_nota"),
        //    knex.raw("nt.numero as numero_nota"),
        //    knex.raw("nt.nombre_tabla_cabecera as nombre_tabla_cabecera"),
        //    knex.raw("nt.nombre_tabla_detalle as nombre_tabla_detalle")
    
        ];
    
    
        
        var query = knex.select(columnas)
            .from('inv_facturas_proveedores as a')
            .innerJoin('system_usuarios as b', function() {
                this.on("a.usuario_id", "b.usuario_id");
            })
            .leftJoin(knex.raw(`(SELECT * FROM logs_facturacion_proveedores_ws_fi as logs WHERE 1 = CASE WHEN logs.estado = '0' THEN 1 END) as c`), function () {
                this.on('c.codigo_proveedor_id', 'a.codigo_proveedor_id')
                    .on('c.numero_factura', 'a.numero_factura');
            })        
            .innerJoin('terceros_proveedores as d', function() {
                this.on("d.codigo_proveedor_id", "a.codigo_proveedor_id")
                // this.on(knex.raw("d.empresa_id = '" + obj.empresaId+"'"));
                // ;
            })
            .innerJoin('terceros as f', function() {
                this.on("f.tipo_id_tercero", "d.tipo_id_tercero")
                    .on("f.tercero_id", "d.tercero_id");
                    // .on("f.empresa_id", "d.empresa_id");
            })
            .leftJoin(knex.raw(`contratacion_produc_proveedor as cpp`), function () {
                this.on("f.tipo_id_tercero", "cpp.tipo_id_tercero")
                    .on("f.tercero_id", "cpp.tercero_id")
                    .on("d.codigo_proveedor_id", "cpp.codigo_proveedor_id");
            })
    
    
            .leftJoin(knex.raw(`(select
                a.empresa_id,
                a.prefijo,
                a.numero,
                a.codigo_proveedor_id,
                a.numero_factura,
                a.valor_nota,
                'inv_notas_debito_proveedor' as nombre_tabla_cabecera,
                'inv_notas_debito_proveedor_d' as nombre_tabla_detalle
                from inv_notas_debito_proveedor a
                UNION
                select
                a.empresa_id,
                a.prefijo,
                a.numero,
                a.codigo_proveedor_id,
                a.numero_factura,
                a.valor_nota,
                'inv_notas_credito_proveedor' as nombre_tabla_cabecera,
                'inv_notas_credito_proveedor_d' as nombre_tabla_detalle
                from inv_notas_credito_proveedor a
                UNION
                SELECT ibmdp.empresa_id,
                ibmdp.prefijo,
                ibmdp.numero,
                ibmdp.codigo_proveedor_id,
                ibmdp.numero_factura,
                ibm.total_costo as valor_nota,
                'inv_bodegas_movimiento' as nombre_tabla_cabecera,
                'inv_bodegas_movimiento_d' as nombre_tabla_detalle
                    FROM inv_bodegas_movimiento_devolucion_proveedor as ibmdp
                    INNER JOIN inv_bodegas_movimiento as ibm
                        ON ibmdp.prefijo = ibm.prefijo and ibmdp.numero = ibm.numero and ibm.empresa_id = '${obj.empresa_id}'
                ) as nt`), function(){
                this.on('nt.codigo_proveedor_id','a.codigo_proveedor_id')
                    .on('nt.numero_factura','a.numero_factura')
            })
    
    
            .innerJoin('empresas as g', function() {
                this.on("a.empresa_id", "g.empresa_id");
            })
            .groupBy([
                "a.numero_factura",
                "a.valor_factura",
                "c.mensaje",
                "b.nombre",
                "a.observaciones",
                "c.estado",
                "a.codigo_proveedor_id",
                "f.nombre_tercero",
                "f.tercero_id",
                "f.tipo_id_tercero",
                "g.razon_social",
                "g.tipo_id_tercero",
                "g.id",
                "g.direccion",
                "cpp.condiciones_entrega",
                "cpp.observaciones"
            ])
            .orderBy("a.fecha_registro", "desc")        
            .where(function() {
    
                if (obj.fechaInicio !== '' && (obj.filtro.tipo !== 'Factura')) {
                    this.andWhere(knex.raw("a.fecha_registro::date  >= '" + obj.fechaInicio + "' "));
                }
                if (obj.fechaFin !== '' && (obj.filtro.tipo !== 'Factura')) {
                    this.andWhere(knex.raw("a.fecha_registro::date  <= '" + obj.fechaFin + "' "));
                }
                if ((obj.filtro.tipo === 'Nombre') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("f.nombre_tercero ilike " + " '%" + obj.terminoBusqueda + "%'"));
                }        
                if ((obj.filtro.tipo === 'Factura') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("a.numero_factura = '" + obj.terminoBusqueda+"'"));
                }        
                if ((obj.filtro.tipo !== 'Nombre' && obj.filtro.tipo !== 'Factura') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("f.tercero_id  ilike " +  " '%" + obj.terminoBusqueda + "%'"))
                        .andWhere(knex.raw("f.tipo_id_tercero = '"+obj.filtro.tipo+"'"));
                }
                if (obj.codigo_proveedor_id !== undefined) {
                    this.andWhere("a.codigo_proveedor_id",obj.codigo_proveedor_id);
                }
                if (obj.numero_factura !== undefined) {
        //            this.andWhere("a.numero_factura",obj.numero_factura)
                    this.andWhere(knex.raw("a.numero_factura = '"+obj.numero_factura+"'"));
                }
            })
            .andWhere('a.empresa_id', obj.empresaId);

        // let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarFacturaProveedor Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }


    async consultarFacturaProveedorDetalle(obj){
        // var columnas = [
        //     "a.codigo_producto",
        //     "a.porc_iva",
        //     "a.cantidad",
        //     "a.valor",
        //     "a.lote",
        // knex.raw("to_char(a.fecha_vencimiento,'DD/MM/YYYY') as fecha_vencimiento"),
        //     "a.numero_factura",
        //     "a.item_id",
        //     "a.cantidad_devuelta",
        //     "a.codigo_proveedor_id",
        //     "b.prefijo",
        //     "b.numero",
        //     "b.orden_pedido_id",
        //     "e.sw_insumos",
        //     "e.sw_medicamento",
        //     "d.codigo_cum",
        //     knex.raw("fc_descripcion_producto(a.codigo_producto) as descripcion"),
        //     knex.raw("b.prefijo||'-'||b.numero as recepcion_parcial_id"),
        //     knex.raw("(a.valor/((a.porc_iva/100)+1)) as valor_unitario"),
        //     knex.raw("(a.valor-(a.valor/((a.porc_iva/100)+1))) as iva"),
        //     knex.raw("((a.valor/((a.porc_iva/100)+1))*a.cantidad) as subtotal"),
        //     knex.raw("(a.valor * a.cantidad) as subtotal"),
        //     // knex.raw("((a.valor-(a.valor/((a.porc_iva/100)+1)))*a.cantidad) as iva_total"),
        //     knex.raw("(a.valor * a.cantidad)*(a.porc_iva / 100) as iva_total"),            
        //     // knex.raw("(a.valor * a.cantidad) as total"),
        //     knex.raw("(a.valor * a.cantidad)+(a.valor * a.cantidad*(a.porc_iva / 100)) as total"),
        //     // knex.raw("(a.valor * a.cantidad) as total1"),
        //     knex.raw("(a.valor * a.cantidad)+(a.valor * a.cantidad*(a.porc_iva / 100)) as total1"),
        //     knex.raw("c.descripcion as documento")
        // ];
        

        var columnas = [
            "a.codigo_producto",
            "a.porc_iva",
            "a.cantidad",
            "a.valor",
            "a.lote",
            knex.raw("to_char(a.fecha_vencimiento,'DD/MM/YYYY') as fecha_vencimiento"),
            "a.numero_factura",
            "a.item_id",
            "a.cantidad_devuelta",
            "a.codigo_proveedor_id",
            "b.prefijo",
            "b.numero",
            "b.orden_pedido_id",
            "e.sw_insumos",
            "e.sw_medicamento",
            "d.codigo_cum",
            knex.raw("fc_descripcion_producto(a.codigo_producto) as descripcion"),
            knex.raw("b.prefijo||'-'||b.numero as recepcion_parcial_id"),
            knex.raw("(a.valor/((a.porc_iva/100)+1)) as valor_unitario"),
            knex.raw("(a.valor-(a.valor/((a.porc_iva/100)+1))) as iva"),
            knex.raw("((a.valor/((a.porc_iva/100)+1))*a.cantidad) as subtotal"),
            knex.raw("((a.valor-(a.valor/((a.porc_iva/100)+1)))*a.cantidad) as iva_total"),
            knex.raw("(a.valor * a.cantidad) as total"),
            knex.raw("(a.valor * a.cantidad) as total1"),
            knex.raw("c.descripcion as documento"),
            knex.raw("f.torre || '-' || f.picking as ubicacion")
        ];

        var query = knex.select(columnas)
                .from('inv_facturas_proveedores_d as a')
                    .innerJoin('inventarios_productos as d', function() {
                this.on("a.codigo_producto", "d.codigo_producto")
            })    
                    .innerJoin('inv_grupos_inventarios as e', function() {
                this.on("d.grupo_id", "e.grupo_id")
            })
                    .innerJoin('inv_recepciones_parciales as b', function() {
                this.on("a.recepcion_parcial_id", "b.recepcion_parcial_id")
            })
                    .innerJoin('documentos as c', function() {
                this.on("b.empresa_id", "c.empresa_id")
                    .on("b.prefijo", "c.prefijo")
            })
            .leftJoin(knex.raw(`
                LATERAL (
                    SELECT pt.codigo_producto, pt.torre, pt.picking
                    FROM param_torreproducto pt
                    WHERE d.codigo_producto = pt.codigo_producto
                    LIMIT 1
                ) f ON TRUE
            `))
                .orderBy("a.item_id", "ASC")
                .where(function() {
            
            if (obj.codigo_proveedor_id !== undefined) {
                this.andWhere("a.codigo_proveedor_id",obj.codigo_proveedor_id)
            }
            if (obj.numero_factura !== undefined) {
                this.andWhere("a.numero_factura",obj.numero_factura)
            }
            if (obj.numero_orden !== undefined) {
                this.andWhere("b.orden_pedido_id",obj.numero_orden)
            }
        });

        // let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarFacturaProveedorDetalle Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }

    async consultarFacturaProveedorDetalleBonificado(obj){
        var columnas = [
            knex.raw(`a.prefijo||'-'||a.numero as recepcion_parcial_id`),
            "a.codigo_producto",
            knex.raw("fc_descripcion_producto(a.codigo_producto) as descripcion"),
            "a.cantidad",
            "a.total_costo",
            "a.lote",
            knex.raw("to_char(a.fecha_vencimiento,'DD/MM/YYYY') as fecha_vencimiento"),
            "a.prefijo",
            "a.numero",
            "a.valor_unitario",
            "a.prefijo"
        ];
        
        var query = knex.select(columnas)
                .from('inv_bodegas_movimiento_d as a')
                    .innerJoin('inv_recepciones_parciales as b', function() {
                this.on("a.prefijo", "b.prefijo_bonificado")
                    .on("a.numero", "b.numero_bonificado")
                
            })    
                    .innerJoin('inv_facturas_proveedores_d as c', function() {
                this.on("b.recepcion_parcial_id", "c.recepcion_parcial_id")
                  //  .on("a.codigo_producto", "c.codigo_producto")
            })
            .where('c.codigo_proveedor_id',obj.codigo_proveedor_id )
            .andWhere('c.numero_factura', obj.numero_factura)
            .groupBy(1,2,3,4,5,6,7,8,9,10,11);

        // let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarFacturaProveedorDetalleBonificado Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async consultarNotaFacturaProveedor(obj){
        const subQuery = (obj.nombre_tabla_cabecera == 'inv_bodegas_movimiento')?'':`and a.codigo_proveedor_id = ${obj.codigo_proveedor_id}`;
        const columna_costo = (obj.nombre_tabla_cabecera == 'inv_bodegas_movimiento')? `((b.valor_unitario * b.cantidad) * (1  + (porcentaje_gravamen/100)))` :'b.valor_concepto';
        const columna_porc_iva = (obj.nombre_tabla_cabecera == 'inv_bodegas_movimiento')?'porcentaje_gravamen':'porc_iva';

        let query = knex.raw(
            `SELECT
            b.${columna_porc_iva} as porcentaje_gravamen,
            ${columna_costo} as total_costo,
            b.cantidad,
            b.valor_unitario,
            b.prefijo,
            b.numero
            FROM ${obj.nombre_tabla_cabecera} as a
            INNER JOIN ${obj.nombre_tabla_detalle} as b
            ON a.prefijo = b.prefijo and a.numero = b.numero ${obj.nombre_tabla_cabecera == 'inv_bodegas_movimiento' ? 'and a.empresa_id = b.empresa_id': ''}
            WHERE a.prefijo = '${obj.prefijo_nota}'
            and a.numero = ${obj.numero_nota}
            and a.empresa_id = '${obj.empresa_id}'
            ${subQuery}
            `);
        
        // let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarFacturaProveedorDetalleBonificado Query ---------------------------------- ", query.toString());
        return this.Glb.checkQueryAll(result);
    }

    async updateEstadoRecepcionParcial(obj: any, transaccion = null){
        let query = knex("inv_recepciones_parciales").
            where('recepcion_parcial_id', obj.recepcion_parcial_id).
            update({
                sw_facturado: '1'
            });
        
        if (transaccion)
        query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("updateEstadoRecepcionParcial Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el estado de la recepcion parcial.', null, null, transaccion);
    }

    async eliminarFacturaDetalle(obj: any){
        let query = knex('inv_facturas_proveedores_d')
        .where('codigo_proveedor_id', obj.codigo_proveedor_id)
        .andWhere('numero_factura', obj.numero_factura)
        .del()

        let result = await this.Glb.builderSelectResponse(query, true);
        console.log("eliminarFacturaDetalle Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async eliminarFactura(obj: any){
        let query = knex('inv_facturas_proveedores')
        .where('codigo_proveedor_id', obj.codigo_proveedor_id)
        .andWhere('numero_factura', obj.numero_factura)
        .del()

        let result = await this.Glb.builderSelectResponse(query, true);
        console.log("eliminarFactura Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async consultarOrdenesCompraProveedor(obj, transaccion=null)
    {
        var columnas = [
            "ibm.total_costo",
            "c.orden_pedido_id",
            "c.codigo_proveedor_id",
            "c.empresa_id",
            knex.raw("to_char(c.fecha_orden,'dd-MM-yyyy') as fecha_orden"),
            "c.estado",
            "c.sw_unificada",
            "c.observacion",
            "c.codigo_unidad_negocio",
            "c.sw_orden_compra_finalizada",
            "u.nombre",
            "u.usuario",
            "t.nombre_tercero",
            "a.recepcion_parcial_id",
            "a.prefijo",
            "a.numero",
            "a.fecha_registro",
            "a.recepcion_parcial_id",
            "tp.porcentaje_cree",
            "tp.porcentaje_rtf",
            "tp.porcentaje_ica",
            "tp.porcentaje_reteiva",
            "a.sw_facturado",
            knex.raw("(SELECT count(*) \
                        FROM\
                        inv_recepciones_parciales AS a\
                        WHERE\
                        a.orden_pedido_id = c.orden_pedido_id \
                        AND (a.empresa_id = c.empresa_id)\
                        AND sw_facturado = '0') as tiene_recepciones")
        ];


        // let query = await this.__sqlComprasPedidos(columnas, obj);


        var query = knex.select(columnas)
        .from('compras_ordenes_pedidos as c')
        .innerJoin('system_usuarios as u', function() {
            this.on("c.usuario_id", "u.usuario_id");
        })
        .innerJoin('terceros_proveedores as tp', function() {
            this.on("tp.codigo_proveedor_id", "c.codigo_proveedor_id")
            .on(knex.raw("tp.empresa_id = '" + obj.empresaId+"'"));
        })
        .innerJoin('terceros as t', function() {
            this.on("t.tipo_id_tercero", "tp.tipo_id_tercero")
                .on("t.tercero_id", "tp.tercero_id");
                // .on("t.empresa_id", "tp.empresa_id");                
        })
        .innerJoin('inv_recepciones_parciales as a', function() { 
            this.on("a.orden_pedido_id", "c.orden_pedido_id")
                .on("a.empresa_id", "c.empresa_id");
        })
        .innerJoin('documentos as doc', function() { 
            this.on("doc.empresa_id", "c.empresa_id")
                .on("doc.prefijo", "a.prefijo");
        })
        .innerJoin('inv_bodegas_documentos as ibd', function() { 
            this.on("ibd.empresa_id", "c.empresa_id")
                .on("ibd.documento_id", "doc.documento_id");
        })
        .leftJoin('inv_bodegas_movimiento as ibm', function() { 
            this.on("ibm.prefijo", "a.prefijo")
                .on("ibm.numero",  "a.numero")
                .on("ibm.empresa_id", "c.empresa_id");
        })  
        .where(function() {

            if (obj.porFacturar === 1) {
                
                this.andWhere(knex.raw("a.sw_facturado = '0'"));
            }
            if (obj.fechaInicio !== '') {
                
                this.andWhere(knex.raw(`a.fecha_registro >= '${obj.fechaInicio} 00:00:00' `));
            }
            if (obj.fechaFin !== '') {
                
                this.andWhere(knex.raw(`a.fecha_registro <= '${obj.fechaFin} 23:59:59' `));
            }
            if ((obj.tipoBusqueda === 'Nombre') && obj.terminoBusqueda !== "") {
                // this.andWhere(knex.raw("t.nombre_tercero  " + constants.db().LIKE + "'%" + obj.terminoBusqueda + "%'"));
                this.andWhere(knex.raw(`t.nombre_tercero  ilike '%${obj.terminoBusqueda}%'`));
            }
            if ((obj.tipoBusqueda === 'Orden') && obj.terminoBusqueda !== "") {
                this.andWhere(knex.raw("c.orden_pedido_id = " + obj.terminoBusqueda));
            }
            if ((obj.tipoBusqueda === 'Recepcion') && obj.terminoBusqueda !== "") {
                this.andWhere(knex.raw("a.recepcion_parcial_id = " + obj.terminoBusqueda ));
            }
            if ((obj.tipoBusqueda !== 'Nombre' && obj.tipoBusqueda !== 'Orden'  && obj.tipoBusqueda !== 'Recepcion') && obj.terminoBusqueda !== "") {
                // this.andWhere(knex.raw("t.tercero_id  " + constants.db().LIKE + "'%" + obj.terminoBusqueda + "%'"))
                this.andWhere(knex.raw(`t.tercero_id   ilike '%${obj.terminoBusqueda}%'`))
                    .andWhere(knex.raw("t.tipo_id_tercero = '"+obj.tipoBusqueda+"'"));
            }
        })

        .andWhere('c.empresa_id', obj.empresaId)
        .andWhere("doc.tipo_doc_general_id", "I002")
        .andWhere("ibd.sw_estado", "1")
        .andWhere("ibd.bodega", obj.bodegaId)
        .orderBy("c.orden_pedido_id", "desc")            
        .orderBy("c.fecha_orden", "desc");

        if (transaccion) query.transacting(transaccion);
        console.log("Query de consultarOrdenesCompraProveedor ->   ",  query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });

    }

    async encabezadoFactura(obj, transaccion=null) 
    {
        const query = knex.select([
            knex.raw(`(SELECT prefijo from inv_facturas_proveedores_d as ifpd INNER JOIN inv_recepciones_parciales as irp ON irp.recepcion_parcial_id = ifpd.recepcion_parcial_id WHERE ifpd.numero_factura = '${obj.facturaFiscal}' AND ifpd.codigo_proveedor_id = ${obj.proveedorId} LIMIT 1) as prefijo_recepcion`),
            'c.*',
            'u.*',
            'tp.tercero_id',
            knex.raw(`TO_CHAR(c.fecha_registro, 'YYYY') as anio_factura`)
        ])
            .from('inv_facturas_proveedores as c')
            .innerJoin('system_usuarios as u', 'u.usuario_id', 'c.usuario_id')
            .leftJoin('terceros_proveedores as tp',
                function () {
                    this.on("tp.codigo_proveedor_id", "c.codigo_proveedor_id")
                })
            .where('c.codigo_proveedor_id', obj.proveedorId)
            .andWhere('c.empresa_id', obj.empresaId)
            .andWhere('c.numero_factura', obj.facturaFiscal);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de encabezadoFactura ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontro el encabezado de la factura.', null, null, transaccion);

    }

    async detalleFactura(obj, transaccion=null)
    {

        const query = knex.select([
            knex.raw(`fc_descripcion_producto(a.codigo_producto) as descripcion`),
            'a.codigo_producto',
            'a.porc_iva',
            knex.raw(`b.prefijo||'-'||b.numero as recepcion_parcial_id`),
            'a.cantidad',
            'a.valor',
            'a.lote',
            'a.fecha_vencimiento',
            'a.numero_factura',
            'a.item_id',
            'a.cantidad_devuelta',
            'a.codigo_proveedor_id',
            knex.raw(`(a.valor/((a.porc_iva/100)+1)) as valor_unitario`),
            knex.raw(`(a.valor-(a.valor/((a.porc_iva/100)+1))) as iva`),
            knex.raw(`((a.valor/((a.porc_iva/100)+1))*a.cantidad) as subtotal`),
            knex.raw(`((a.valor-(a.valor/((a.porc_iva/100)+1)))*a.cantidad) as iva_total`),
            knex.raw(`(a.valor * a.cantidad) as total`),
            'c.descripcion as documento',
            'b.prefijo',
            'e.sw_insumos',
            'e.sw_medicamento',
            'd.codigo_cum'])
        .from('inv_facturas_proveedores_d as a')
        .innerJoin('inventarios_productos as d', 'a.codigo_producto', 'd.codigo_producto')
        .innerJoin('inv_grupos_inventarios as e', 'd.grupo_id', 'e.grupo_id')
        .innerJoin('inv_recepciones_parciales as b', 'a.recepcion_parcial_id', 'b.recepcion_parcial_id')
        .innerJoin('documentos as c', function () {
            this.on('b.empresa_id', 'c.empresa_id')
                .on('b.prefijo', 'c.prefijo')
        })
        .where('a.numero_factura', obj.facturaFiscal)
        .andWhere('a.codigo_proveedor_id', obj.proveedorId)
        .orderBy('a.item_id');

        if (transaccion) query.transacting(transaccion);
        console.log("Query de detalleFactura ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontro detalle de la factura.', null, null, transaccion);
    }


    async terceroProveedor(obj, transaccion=null)
    {
        const query = knex
            .select(['a.*', 'b.*'])
            .from('terceros as a')
            .innerJoin('terceros_proveedores as b', function () {
                this.on('a.tercero_id', 'b.tercero_id')
                    .on('a.tipo_id_tercero', 'b.tipo_id_tercero')
                // .on(G.knex.raw("b.empresa_id = '" + obj.empresaId+"'"))
            })
            .where('b.codigo_proveedor_id', obj.proveedorId);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de terceroProveedor ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontro detalle de la factura.', null, null, transaccion);
    }

    async retenciones(obj, transaccion=null)
    {
        obj.anio = (obj.anio) ? `'${obj.anio}'` : `TO_CHAR(NOW(),'YYYY')`

        console.log("obj en retenciones >>>>> ", obj);
        
        const query = knex
            .select()
            .from('vnts_bases_retenciones')
            .where('estado', '1')
            .andWhere('empresa_id', obj.empresaId)
            .andWhere('anio', knex.raw(obj.anio));

        
        if (transaccion) query.transacting(transaccion);
        console.log("Query de retenciones ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        return this.Glb.query({ result, transaccion });
    }
    
    async obtener_prefijo_fi(obj, transaccion=null)
    {

        const query = knex
        .select([knex.raw(`trim(COALESCE(b.prefijo, '')) as prefijo_fi`)])
        .from('documentos as a')
        .innerJoin('prefijos_financiero as b', 'a.prefijos_financiero_id', 'b.id')
        .where('a.prefijo', obj.prefijo)
        .andWhere('a.empresa_id', obj.empresaId);
        
        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtener_prefijo_fi ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontro el prefijo FI de la factura!', null, null, transaccion);
    }

    async urlServicio(filtro, transaccion = null)
    {

        const query = knex
            .select('valor as url')
            .from('system_modulos_variables')
            .where(filtro);

        if (transaccion) query.transacting(transaccion);
        console.log("Query de obtener_prefijo_fi ->   ", query.toString());
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        // return this.Glb.query({ result, transaccion });
        return this.Glb.checkQueryAll(result, 'No se encontro el prefijo FI de la factura!', null, null, transaccion);
    }

    
}

export default Query;