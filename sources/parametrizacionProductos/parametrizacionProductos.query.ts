import knex from '../../config/db_connection';
import Error from '../../global_helpers/error/error.helpers';
import Global from '../../global_helpers/global.helpers';
import Settings from '../../lib/Settings';
import Cnts from '../../lib/Constants';

class Query {
    Error: Error;
    Settings: any;
    Cnts: any;
    Global: Global;

    constructor() {
        this.Error = new Error();
        this.Settings = Settings;
        this.Cnts = Cnts;
        this.Global = new Global();
    }

    async listarContratos(empresaId: string, bodegaId: string, terminoBusqueda: string, tipoBusqueda: number, obj: any){
        console.log("obj >>>>>>>>>>>>>> ", obj);

        let parametros = {1: empresaId,2: bodegaId};
        const pagina = obj.page || 1 // Puedes ajustar la variable según tu implementación
        const elementosPorPagina =obj.pageSize  // Puedes ajustar la variable según tu implementación
        const offset = (pagina - 1) * elementosPorPagina



        let filtroContratos= "";

        if (obj.tipoBusqueda == 0) {
            filtroContratos = `a.contrato_cliente_id::TEXT ILIKE '%${obj.terminoBusqueda}%'`;

        }else if(obj.tipoBusqueda == 1){
            filtroContratos = `a.descripcion::TEXT ILIKE '%${obj.terminoBusqueda}%'`;

        }else if(obj.tipoBusqueda == 2){
            filtroContratos = `c.nombre_tercero::TEXT ILIKE '%${obj.terminoBusqueda}%'`;
        }




            console.log('**********llega al query******');
        let sql = `select
                a.contrato_cliente_id,
                a.empresa_id,
                a.tercero_id,
                a.descripcion,
                c.nombre_tercero,
                a.contrato_generico,
                a.valor_contrato as contrato_valor,
                e.nombre as contrato_vendedor,
			    TO_CHAR(a.fecha_inicio, 'DD-MM-YYYY') as contrato_fecha_i,
			    TO_CHAR(a.fecha_final,'DD-MM-YYYY') as contrato_fecha_f,
                CASE
                    WHEN a.contrato_generico = '1'
                        THEN 'CONTRATO GENERICO'
                    WHEN a.tipo_id_tercero IS NOT NULL
                        THEN a.tipo_id_tercero||'-'||a.tercero_id
                    WHEN a.codigo_unidad_negocio IS NOT NULL
                        THEN d.codigo_unidad_negocio||' - '||d.descripcion
                END as contrato_tipo
			from vnts_contratos_clientes a
            left join terceros_clientes b on a.tipo_id_tercero = b.tipo_id_tercero and a.tercero_id = b.tercero_id and a.empresa_id = b.empresa_id
            left join terceros c on b.tipo_id_tercero = c.tipo_id_tercero and b.tercero_id = c.tercero_id
            left join unidades_negocio d on a.codigo_unidad_negocio = d.codigo_unidad_negocio
            inner join vnts_vendedores e on a.tipo_id_vendedor = e.tipo_id_vendedor and a.vendedor_id = e.vendedor_id
            where ${filtroContratos}
            order by a.contrato_cliente_id desc
            offset ${offset} limit ${elementosPorPagina}
            `;
        let query = knex.raw(sql, parametros);
        console.log("Query de listar_contratos*******************************", this.Global.sql(query));

        let result = await this.Global.builderSelectResponse(query)
        return this.Global.checkQueryAll(result, 'Error al listar', null, null);
    }
}
export default Query;
