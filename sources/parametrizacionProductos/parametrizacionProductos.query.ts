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
    async listarContratos(empresaId: string, bodegaId: string, terminoBusqueda: string) {
        //, 4: tipoBusqueda
        let filtroBusqueda = "";
        let parametros = { 1: empresaId, 2: bodegaId, 3: terminoBusqueda };
        if (terminoBusqueda < '0') {
            console.log("entra si no encuentra busqueda");
            filtroBusqueda = ` AND (c.tercero_id  ${Cnts.db.LIKE} :3) `;
            parametros["3"] = '%' + terminoBusqueda + '%';
        }

        if (terminoBusqueda) {
            filtroBusqueda = ` AND (a.nombre_tercero  ${Cnts.db.LIKE} :3 OR c.tercero_id  ${Cnts.db.LIKE} :3)`;

            parametros["3"] = '%' + terminoBusqueda + '%';
        }

        let sql = `
        SELECT
            a.nombre_tercero,
            a.direccion,
            a.telefono,
            a.email,
            c.contrato_cliente_id as numero_contrato,
            c.empresa_id,
            c.descripcion as descripcion_contrato,
            TO_CHAR(c.fecha_inicio, 'mm-dd-yyyy') AS fecha_inicio,
            TO_CHAR(c.fecha_final, 'dd-mm-yyyy') AS fecha_final,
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
            d.nombre as nombre_vendedor
        from
            terceros a
            left join terceros_clientes b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id
            left join vnts_contratos_clientes c on b.empresa_id = c.empresa_id and b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id = c.tercero_id
            left join vnts_vendedores d on d.tipo_id_vendedor = c.tipo_id_vendedor and c.vendedor_id = d.vendedor_id
            left join unidades_negocio e on c.codigo_unidad_negocio = e.codigo_unidad_negocio
            left join vnts_contratos_clientes_productos f on c.contrato_cliente_id = f.contrato_cliente_id

        where
            a.nombre_tercero  ${Cnts.db.LIKE} :3 OR c.tercero_id  ${Cnts.db.LIKE} :3
        group by 1,2,3,4,5,6,7,8,9,10,11,12,13,14, 15, 16, 17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33
        order by
            c.contrato_cliente_id desc
        `
        const query = knex.raw(sql, parametros);
        console.log("Query de listar_contratos*******************************", this.Glb.sql(query));

        return await this.Glb.rawSelectResponse(query);
    }

    async actualizarContrato(datos) {
        let actualizar: any = {
            valor_contrato: datos.valor_contrato,
            dias_plazo: datos.dias_plazo,
            porcentaje_genericos: datos.porcentaje_genericos,
            porcentaje_marcas: datos.porcentaje_marcas,
            porcentajes_insumos: datos.porcentajes_insumos,
            descripcion: datos.descripcion_contrato,
            condiciones_cliente: datos.condiciones_cliente,
            observaciones: datos.observaciones,
            tipo_id_vendedor: datos.tipo_id_vendedor,
            vendedor_id: datos.vendedor_id
        };

        console.log('actualizar ******************************************', actualizar);

        let query = knex("vnts_contratos_clientes").where("contrato_cliente_id", datos.contrato_cliente_id).update(actualizar);
        console.log(`query ::::::::::::::::::::::::`, this.Glb.sql(query));
        let result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al actualizar el contrato');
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
            left join inventarios_productos b on b.codigo_producto = a.codigo_producto
            left join inventarios c on c.codigo_producto = b.codigo_producto
            left join vnts_contratos_clientes d on d.contrato_cliente_id = a.contrato_cliente_id and d.empresa_id = c.empresa_id
        where
            a.contrato_cliente_id = ${data} and d.empresa_id = c.empresa_id
        group by 1,2,3,4,5,6,7,8
        order by nombre_producto
        `

        const query = knex.raw(sql);
        console.log("Query de listar_productos_contrato*******************************", this.Glb.sql(query));

        return this.Glb.rawSelectResponse(query);

    }
    
}
export default Query;
