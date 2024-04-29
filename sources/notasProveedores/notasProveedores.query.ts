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

}

export default notasProveedoresQuery