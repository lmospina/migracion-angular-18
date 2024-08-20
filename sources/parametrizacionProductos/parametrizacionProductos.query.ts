import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';
import { sql } from 'sql-formatter';
import { C } from '@angular/cdk/keycodes';
import { Session } from 'protractor';

class Query {
    Error: Error;
    Settings: any;
    Cnts: any;
    Glb: Global;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Glb = new Global();
    }
    //, tipoBusqueda: string
    async listarContratos(empresaId: string, bodegaId: string, terminoBusqueda: string, tipoBusqueda: number, obj: any){
        console.log("obj >>>>>>>>>>>>>> ", obj);

        let parametros = {1: empresaId,2: bodegaId};
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina =obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina



        let filtroContratos= "";

        if (obj.tipoBusqueda == '0') {
            filtroContratos = `c.contrato_cliente_id::TEXT ILIKE '%${obj.terminoBusqueda}%'`;

        }else if(obj.tipoBusqueda == '1'){
            filtroContratos = `c.descripcion::TEXT ILIKE '%${obj.terminoBusqueda}%'`;

        }else if(obj.tipoBusqueda == '2'){
            filtroContratos = `a.nombre_tercero::TEXT ILIKE '%${obj.terminoBusqueda}%'`;
        }




            console.log('**********llega al query******');
        let sql = `SELECT DISTINCT
            a.nombre_tercero,
            a.direccion,
            a.telefono,
            a.email,
            c.valor_contrato as contrato_valor,
            c.contrato_cliente_id as numero_contrato,
            c.empresa_id,
            c.descripcion as descripcion_contrato,
            TO_CHAR(c.fecha_inicio, 'dd-mm-yyyy') AS fecha_inicio,
            TO_CHAR(c.fecha_final, 'dd-mm-yyyy') AS fecha_final,
            c.fecha_inicio AS fecha_inicio2,
            c.fecha_final AS fecha_final2,
            c.tipo_id_tercero as tipo_documento,
            c.tercero_id as documento,
            c.codigo_unidad_negocio as unidad_negocio,
            c.contrato_generico,
            c.condiciones_cliente,
            c.observaciones,
            c.estado,
            c.porcentaje_genericos,
            c.porcentaje_marcas,
            c.porcentajes_insumos,
            c.tipo_id_vendedor,
            c.vendedor_id,
            c.valor_contrato,
            c.saldo,
            c.usuario_id,
            TO_CHAR(c.fecha_registro, 'dd-mm-yyyy') AS fecha_registro,
            c.facturar_iva,
            c.sw_sincroniza,
            c.sw_autorizacion,
            c.sw_facturacion_agrupada,
            c.dias_plazo,
            c.cupo_credito,
            e.descripcion as descripcion_unidad,
            d.nombre as nombre_vendedor,
            CASE
                WHEN c.contrato_generico = '1'
                    THEN 'CONTRATO GENERICO'
                WHEN c.tipo_id_tercero IS NOT NULL
                    THEN c.tipo_id_tercero||'-'||c.tercero_id
                WHEN c.codigo_unidad_negocio IS NOT NULL
                    THEN e.codigo_unidad_negocio||' - '||e.descripcion
            END as contrato_tipo
            from terceros a
            left join terceros_clientes b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id
            left join vnts_contratos_clientes c on b.empresa_id = c.empresa_id and b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id = c.tercero_id
            inner join vnts_vendedores d on d.tipo_id_vendedor = c.tipo_id_vendedor and c.vendedor_id = d.vendedor_id
            left join unidades_negocio e on c.codigo_unidad_negocio = e.codigo_unidad_negocio
            left join vnts_contratos_clientes_productos f on c.contrato_cliente_id = f.contrato_cliente_id
            where ${filtroContratos}
            order by c.contrato_cliente_id desc
            offset ${offset} limit ${elementosPorPagina}
            `;
        let query = knex.raw(sql, parametros);
        console.log("Query de listar_contratos*******************************", this.Glb.sql(query));

        let result = await this.Glb.builderSelectResponse(query)
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);
    }

    async actualizarContrato(obj) {
        
        let actualizar: any = {
            // tipo_id_tercero: obj.tipo_documento,
            // tercero_id: obj.documento,
            valor_contrato: obj.valor_contrato,
            dias_plazo: obj.dias_plazo,
            porcentaje_genericos: obj.porcentaje_genericos,
            porcentaje_marcas: obj.porcentaje_marcas,
            porcentajes_insumos: obj.porcentajes_insumos,
            descripcion: obj.descripcion_contrato,
            condiciones_cliente: obj.condiciones_cliente,
            observaciones: obj.observaciones,
            tipo_id_vendedor: obj.tipo_id_vendedor,
            vendedor_id: obj.vendedor_id,
            fecha_inicio: obj.fecha_inicio2,
            fecha_final: obj.fecha_final2,
            facturar_iva: obj.facturar_iva,
            sw_sincroniza: obj.sw_sincroniza,
            sw_autorizacion: obj.sw_autorizacion,
        };

        console.log('actualizar ******************************************', actualizar);

        let query = knex("vnts_contratos_clientes").where("contrato_cliente_id", obj.contrato_cliente_id).update(actualizar);
        console.log(`query ::::::::::::::::::::::::`, this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el contrato');
    }

    async agregarProducto(obj: any){
        const producto = obj;
        let sql = `INSERT INTO vnts_contratos_clientes_productos (
            contrato_cliente_id,
            codigo_producto,
            precio_pactado,
            justificacion,
            usuario_id,
            ip
        ) VALUES (
           :1,
           :2,
           :3,
           :4,
           :5,
           :6
        )`

        const query = knex.raw(sql, { 1: producto.contrato_cliente_id, 2: producto.codigo_producto, 3: producto.precio_pactado, 4: producto.justificacion, 5: obj.usuarioId, 6: obj.ip});
         console.log("GetDocTemporalTranslado Query ---------------------------------- ", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'El documento Temporal no existe');
    }

    async listarVendedor(data) {
        let sql = `
        SELECT
            a.tipo_id_vendedor,
            a.vendedor_id,
            a.nombre as descripcion,
            a.estado
        from
           vnts_vendedores a
        where
            a.estado = '1'
        order by
            a.nombre desc
        `
        const query = knex.raw(sql);
        console.log("Query de listar_vendedores*******************************", this.Glb.sql(query));

        return this.Glb.rawSelectResponse(query);

    }

    async listadoProductosContrato(data) {

       let parametros = {1:data}

        let sql = `
        SELECT
            a.contrato_cliente_id,
            a.codigo_producto,
            a.precio_pactado,
            a.justificacion,
            c.costo_ultima_compra,
            b.sw_requiereautorizacion_despachospedidos as requiere_autorizacion,
            fc_descripcion_producto(b.codigo_producto) as nombre_producto,
            d.empresa_id
        from
            vnts_contratos_clientes_productos a
            inner join inventarios_productos b on b.codigo_producto = a.codigo_producto
            left join inventarios c on c.codigo_producto = b.codigo_producto
            left join vnts_contratos_clientes d on d.contrato_cliente_id = a.contrato_cliente_id and d.empresa_id = c.empresa_id
        where
            a.contrato_cliente_id = ${data} and d.empresa_id = c.empresa_id
        group by 1,2,3,4,5,6,7,8
        order by nombre_producto
        `

        const query = knex.raw(sql, parametros);
        console.log("Query de listar_productos_contrato*******************************", this.Glb.sql(query));

        let result = await this.Glb.builderSelectResponse(query)
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);


    }

    async listarProductosAgregar(obj) {
        let filtrarProductosAgregar = `b.descripcion::TEXT ILIKE '%${obj.filtroBusqueda}%'`;
        let filtrarProductosAgregar1 = `"a"."codigo_producto"::TEXT ILIKE '%${obj.filtroBusqueda1}%'`;
        let filtrarProductosAgregar2 = `c.descripcion::TEXT ILIKE '%${obj.filtroBusqueda2}%'`;
        let filtrarProductosAgregar3 = `d.descripcion::TEXT ILIKE '%${obj.filtroBusqueda3}%'`;
    
        let sql = `
            select
                "a"."codigo_producto" as "codigo",
                fc_descripcion_producto(b.codigo_producto) as descripcion,
                "b"."sw_requiereautorizacion_despachospedidos" as "requiere_autorizacion",
                (a.costo_ultima_compra)/((COALESCE(b.porc_iva,
                0)/100)+1) as costo_ultima_compra,
                "a"."costo"
            from
                "inventarios" as "a"
                inner join "inventarios_productos" as "b"
                    on "a"."codigo_producto" = "b"."codigo_producto"
                inner join "inv_subclases_inventarios" as "c"
                    on "b"."grupo_id" = "c"."grupo_id"
                    and "b"."clase_id" = "c"."clase_id"
                    and "b"."subclase_id" = "c"."subclase_id"
                inner join "inv_clases_inventarios" as "d"
                    on "c"."grupo_id" = "d"."grupo_id"
                    and "c"."clase_id" = "d"."clase_id"
            where
                "a"."empresa_id" = '${obj.empresaId}'
            and
                ${filtrarProductosAgregar}
            and
                ${filtrarProductosAgregar1}
            and
                ${filtrarProductosAgregar2}
            and
                ${filtrarProductosAgregar3}
            and
                "a"."codigo_producto" NOT IN (
                    select
                        a.codigo_producto
                    from
                        vnts_contratos_clientes_productos a
                        inner join inventarios_productos b on b.codigo_producto = a.codigo_producto
                        left join inventarios c on c.codigo_producto = b.codigo_producto
                        left join vnts_contratos_clientes d on d.contrato_cliente_id = a.contrato_cliente_id and d.empresa_id = c.empresa_id
                    where
                        a.contrato_cliente_id = ${obj.contrato_cliente_id}
                        and d.empresa_id = c.empresa_id
                )
            order by "b"."descripcion" asc limit 50
        `;
    
        const query = knex.raw(sql);
        console.log("Query de listarProductosAgregar---------------------------", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query);
        return this.Glb.checkQueryAll(result, 'Error al listar', null, null);
    }
    

    async actualizarPrecioPactado(obj){
        //console.log('obj*********************', obj);
        
        let actualizar: any = {
            contrato_cliente_id: obj.contrato_cliente_id,
            codigo_producto: obj.codigo_producto,
            precio_pactado: obj.precio_pactado,
            justificacion: obj.justificacion
        };

        //console.log('actualizar ******************************************', actualizar);

        let query = knex("vnts_contratos_clientes_productos").where("contrato_cliente_id", obj.contrato_cliente_id).andWhere("codigo_producto",obj.codigo_producto).update(actualizar);
        //console.log("Query actializar Producto_Pactado*******************************", this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el contrato');
    }

    async removeProduct(obj){
        let remove: any = {
            contrato_cliente_id: obj.contrato_cliente_id,
            codigo_producto: obj.codigo_producto
        };

        let query = knex("vnts_contratos_clientes_productos").where("contrato_cliente_id", obj.contrato_cliente_id).andWhere("codigo_producto", obj.codigo_producto).del();
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al eliminar el contrato');
    }

    async removeAllProducts(obj){
        let removeAll: any = {
            contrato_cliente_id: obj.contrato_cliente_id,
        };
        let query = knex("vnts_contratos_clientes_productos").where("contrato_cliente_id", obj.contrato_cliente_id).del();
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al eliminar todos los contratos')
    }
}
export default Query;
