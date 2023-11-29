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
                "b"."cxp_proveedor"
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
        return this.Glb.checkQueryAll(result);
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
    
        var sql = knex.select(columnas)
                .from('inv_recepciones_parciales_d as a')
                .innerJoin('inv_recepciones_parciales as irp', function () {
                    this.on("a.recepcion_parcial_id", "irp.recepcion_parcial_id")
                })
                .where("a.recepcion_parcial_id", obj.recepcion_parcial_id)
                .orderBy("a.codigo_producto");

        let query = knex.raw(sql)
        let result = await this.Glb.builderSelectResponse(query);
        console.log("consultarTerceroProveedor Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async ingresarFacturaDetalle(obj, transaccion = null){
        var query= knex("inv_facturas_proveedores_d").insert({
        
            codigo_producto: obj.codigo_producto,
            porc_iva: obj.porc_iva,
            recepcion_parcial_id: obj.recepcion_parcial_id,
            cantidad: obj.cantidad,
            valor: obj.valor,
            lote: obj.lote,
            fecha_vencimiento: obj.fecha_vencimiento,
            numero_factura: obj.numero_factura,
            codigo_proveedor_id: obj.codigo_proveedor_id
        });

        if (transaccion)
            query.transacting(transaccion);
        let result = await this.Glb.builderSelectResponse(query, true, transaccion);
        console.log("ingresarFacturaDetalle Query ---------------------------------- "/*, query.toString()*/);
        return this.Glb.checkQueryAll(result);
    }

    async consultarFacturaProveedor(obj){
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
    
                if (obj.fechaInicio !== '') {
                    this.andWhere(knex.raw("a.fecha_registro::date  >= '" + obj.fechaInicio + "' "));
                }
                if (obj.fechaFin !== '') {
                    this.andWhere(knex.raw("a.fecha_registro::date  <= '" + obj.fechaFin + "' "));
                }
                if ((obj.filtro.tipo === 'Nombre') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("f.nombre_tercero " + this.Constants.db.LIKE + " '%" + obj.terminoBusqueda + "%'"));
                }        
                if ((obj.filtro.tipo === 'Factura') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("a.numero_factura = '" + obj.terminoBusqueda+"'"));
                }        
                if ((obj.filtro.tipo !== 'Nombre' && obj.filtro.tipo !== 'Factura') && obj.terminoBusqueda !== "") {
                    this.andWhere(knex.raw("f.tercero_id " + this.Constants.db.LIKE + " '%" + obj.terminoBusqueda + "%'"))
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
    }



    // FacturacionProveedoresModel.prototype.consultarFacturaProveedor = function(obj, callback) {
    //     console.log("entra en FacturacionProveedoresModel.prototype.consultarFacturaProveedor");
    //     var aux = (obj.codigo_proveedor_id !== undefined) 
    //     var columnas = [
    
    //         knex.raw(`(SELECT STRING_AGG (sub_consulta.prefijo_numero, ', ')
     
    //         FROM
    //         ( select
    //                 (irp.prefijo || ' - ' || irp.numero)AS prefijo_numero
    //                from
    //                    inv_recepciones_parciales AS irp
    //                inner join
    //                    inv_facturas_proveedores_d AS ifv
    //                        ON  ifv.recepcion_parcial_id = irp.recepcion_parcial_id
    //                where
    //                    ifv.numero_factura  = a.numero_factura
    //                            group by 1
    //                                 ) as sub_consulta) as prefijo_numero_ingreso`),
    //         "a.numero_factura",
    //         "a.valor_factura",
    //         knex.raw(`COALESCE((c.mensaje), (SELECT mensaje FROM logs_facturacion_proveedores_ws_fi WHERE numero_factura = a.numero_factura LIMIT 1)) AS mensaje`),
    //         "b.nombre",
    //         "a.observaciones",
    //         knex.raw("COALESCE((c.estado), '1') AS estado"),
    //         "a.codigo_proveedor_id",
    //         "f.nombre_tercero", 
    //         "f.tercero_id",
    //         "f.tipo_id_tercero",
    //         "f.direccion",
    //         "g.razon_social",
    //         "g.tipo_id_tercero",
    //         "g.id",
    //         "a.empresa_id",
    //         "a.valor_descuento",
    //         knex.raw("a.porc_rtf as porcentajeRtf"),
    //         knex.raw("a.porc_ica as porcentajeIca"),
    //         knex.raw("a.porc_rtiva as porcentajeReteiva"),
    //         knex.raw("a.porc_cree as porcentajeCree"),
    //         knex.raw("g.direccion as direccion_empresa"),
    //         knex.raw("TO_CHAR(a.fecha_registro,'YYYY') as anio_factura"),
    //         knex.raw("TO_CHAR(a.fecha_factura,'dd/mm/yy') as fecha_factura_n"),
    //         knex.raw("TO_CHAR(a.fecha_radicacion_factura,'dd/mm/yy') as fecha_radicacion_n"),
    //         knex.raw("to_char(a.fecha_registro,'dd-MM-yyyy') as fecha_registro"),
    //         knex.raw("to_char(a.fecha_vencimiento,'dd-MM-yyyy') as fecha_vencimiento"),
    //         knex.raw("(case when c.estado='0' then 'Sincronizado' else 'NO Sincronizado' end) as descripcion_estado"),
    //         knex.raw("(COALESCE(cpp.condiciones_entrega, 'SIN CONTRATO') || ' - ' || COALESCE(cpp.observaciones, '')) as condicion_comercial"),
    
    //         knex.raw(`	case 
    //         when  a.codigo_proveedor_id = 495 then 3.5 
    //         when  a.codigo_proveedor_id = 1681 then 2.5         
    //         else (
    //         CASE when
    //             regexp_replace(
    //                 trim(
    //                     substr(
    //                         trim(regexp_replace(       
    //                                 (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
    //                             )),
    //                         strpos(
    //                             trim(regexp_replace(       
    //                                 (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
    //                             )),' '
        
    //                         )
    //                     )
    //                 )
    //                 ,',','.'
    //                 ) IS NOT NULL AND
    //                 regexp_replace(
    //                 trim(
    //                     substr(
    //                         trim(regexp_replace(       
    //                                 (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
    //                             )),
    //                         strpos(
    //                             trim(regexp_replace(       
    //                                 (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
    //                             )),' '
        
    //                         )
    //                     )
    //                 )
    //                 ,',','.'
    //                 ) NOT SIMILAR TO '%[a-z,A-Z, ]%'
    //             THEN
    //             regexp_replace(
    //                 trim(
    //                     substr(
    //                         trim(regexp_replace(       
    //                                 (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
    //                             )),
    //                         strpos(
    //                             trim(regexp_replace(       
    //                                 (trim(both '%' from (substring(' ' || a.observaciones from '......%')))),'-',' '
    //                             )),' '
        
    //                         )
    //                     )
    //                 )
    //                 ,',','.'
    //                 )::double precision 
    //             ELSE 0 END
    //        ) end as descuento`),
    
    //        knex.raw("COALESCE(nt.valor_nota, 0)::double precision  as valor_nota"),
    //        knex.raw("nt.prefijo as prefijo_nota"),
    //        knex.raw("nt.numero as numero_nota"),
    //        knex.raw("nt.nombre_tabla_cabecera as nombre_tabla_cabecera"),
    //        knex.raw("nt.nombre_tabla_detalle as nombre_tabla_detalle")
    
    //     ];
    
    
        
    //     var query = knex.select(columnas)
    //         .from('inv_facturas_proveedores as a')
    //         .innerJoin('system_usuarios as b', function() {
    //             this.on("a.usuario_id", "b.usuario_id");
    //         })
    //         .leftJoin(knex.raw(`(SELECT * FROM logs_facturacion_proveedores_ws_fi as logs WHERE 1 = CASE WHEN logs.estado = '0' THEN 1 END) as c`), function () {
    //             this.on('c.codigo_proveedor_id', 'a.codigo_proveedor_id')
    //                 .on('c.numero_factura', 'a.numero_factura');
    //         })        
    //         .innerJoin('terceros_proveedores as d', function() {
    //             this.on("d.codigo_proveedor_id", "a.codigo_proveedor_id")
    //             // this.on(knex.raw("d.empresa_id = '" + obj.empresaId+"'"));
    //             // ;
    //         })
    //         .innerJoin('terceros as f', function() {
    //             this.on("f.tipo_id_tercero", "d.tipo_id_tercero")
    //                 .on("f.tercero_id", "d.tercero_id");
    //                 // .on("f.empresa_id", "d.empresa_id");
    //         })
    //         .leftJoin(knex.raw(`contratacion_produc_proveedor as cpp`), function () {
    //             this.on("f.tipo_id_tercero", "cpp.tipo_id_tercero")
    //                 .on("f.tercero_id", "cpp.tercero_id")
    //                 .on("d.codigo_proveedor_id", "cpp.codigo_proveedor_id");
    //         })
    
    
    //         .leftJoin(knex.raw(`(select
    //             a.empresa_id,
    //             a.prefijo,
    //             a.numero,
    //             a.codigo_proveedor_id,
    //             a.numero_factura,
    //             a.valor_nota,
    //             'inv_notas_debito_proveedor' as nombre_tabla_cabecera,
    //             'inv_notas_debito_proveedor_d' as nombre_tabla_detalle
    //             from inv_notas_debito_proveedor a
    //             UNION
    //             select
    //             a.empresa_id,
    //             a.prefijo,
    //             a.numero,
    //             a.codigo_proveedor_id,
    //             a.numero_factura,
    //             a.valor_nota,
    //             'inv_notas_credito_proveedor' as nombre_tabla_cabecera,
    //             'inv_notas_credito_proveedor_d' as nombre_tabla_detalle
    //             from inv_notas_credito_proveedor a
    //             UNION
    //             SELECT ibmdp.empresa_id,
    //             ibmdp.prefijo,
    //             ibmdp.numero,
    //             ibmdp.codigo_proveedor_id,
    //             ibmdp.numero_factura,
    //             ibm.total_costo as valor_nota,
    //             'inv_bodegas_movimiento' as nombre_tabla_cabecera,
    //             'inv_bodegas_movimiento_d' as nombre_tabla_detalle
    //                 FROM inv_bodegas_movimiento_devolucion_proveedor as ibmdp
    //                 INNER JOIN inv_bodegas_movimiento as ibm
    //                     ON ibmdp.prefijo = ibm.prefijo and ibmdp.numero = ibm.numero and ibm.empresa_id = '${obj.empresa_id}'
    //             ) as nt`), function(){
    //             this.on('nt.codigo_proveedor_id','a.codigo_proveedor_id')
    //                 .on('nt.numero_factura','a.numero_factura')
    //         })
    
    
    //         .innerJoin('empresas as g', function() {
    //             this.on("a.empresa_id", "g.empresa_id");
    //         })
    //         .orderBy("a.fecha_registro", "desc")        
    //         .where(function() {
    
    //             if (obj.fechaInicio !== '') {
    //                 this.andWhere(knex.raw("a.fecha_registro::date  >= '" + obj.fechaInicio + "' "));
    //             }
    //             if (obj.fechaFin !== '') {
    //                 this.andWhere(knex.raw("a.fecha_registro::date  <= '" + obj.fechaFin + "' "));
    //             }
    //             if ((obj.filtro.tipo === 'Nombre') && obj.terminoBusqueda !== "") {
    //                 this.andWhere(knex.raw("f.nombre_tercero " + this.Constants.db.LIKE + " '%" + obj.terminoBusqueda + "%'"));
    //             }        
    //             if ((obj.filtro.tipo === 'Factura') && obj.terminoBusqueda !== "") {
    //                 this.andWhere(knex.raw("a.numero_factura = '" + obj.terminoBusqueda+"'"));
    //             }        
    //             if ((obj.filtro.tipo !== 'Nombre' && obj.filtro.tipo !== 'Factura') && obj.terminoBusqueda !== "") {
    //                 this.andWhere(knex.raw("f.tercero_id " + this.Constants.db.LIKE + " '%" + obj.terminoBusqueda + "%'"))
    //                     .andWhere(knex.raw("f.tipo_id_tercero = '"+obj.filtro.tipo+"'"));
    //             }
    //             if (obj.codigo_proveedor_id !== undefined) {
    //                 this.andWhere("a.codigo_proveedor_id",obj.codigo_proveedor_id);
    //             }
    //             if (obj.numero_factura !== undefined) {
    //     //            this.andWhere("a.numero_factura",obj.numero_factura)
    //                 this.andWhere(knex.raw("a.numero_factura = '"+obj.numero_factura+"'"));
    //             }
    //         })
    //         .andWhere('a.empresa_id', obj.empresaId);        
    
    //     if(obj.paginaActual !== undefined ){
    //         query
    //             .limit(G.settings.limit).
    //             offset((obj.paginaActual - 1) * G.settings.limit);
    //     }
    
    //     console.log('Query de FacturacionProveedoresModel.prototype.consultarFacturaProveedor', G.format.sql(query));
    
    //     query
    //         .then(resultado => {
    //             callback(false, resultado);
    //         }).catch(err => {
    //             console.log("err [consultarFacturaProveedor]:", err);
    //             callback(err);
    //         });
    // };

}

export default Query;