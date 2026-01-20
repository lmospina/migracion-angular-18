// sources/temperaturas/temperaturas.query.ts
import { log } from 'console';
import knex from '../../config/db_connection';
import Global from '../../global_helpers/global.helpers';
import Cnts from '../../lib/Constants';

class TemperaturasQuery {
    Glb: Global;

    constructor() {
        this.Glb = new Global();
    }
    async listarNeveras(params: any) {
        console.log('🎯 Parámetros recibidos en query.listarNeveras:', params);

        const { empresaId, centroUtilidadId, bodegaId } = params;
        console.log('🔍 Valores extraídos:', {
            empresaId,
            centroUtilidadId,
            bodegaId,
        });

        const sql = `
        SELECT * FROM neveras_bodega 
        WHERE estado = true
        AND empresa_id = '${empresaId}'
        AND centro_utilidad = '${centroUtilidadId}'
        AND bodega_id = '${bodegaId}'
    `;

        console.log('📝 SQL ejecutado:', sql);

        const query = knex.raw(sql);
        const result = await this.Glb.builderSelectResponse(query, true);
        console.log('✅ Resultado final del query:', result);

        return this.Glb.checkQueryAll(result);
    }

    async obtenerNevera(obj: any) {
        const neveraQuery = `
        SELECT temp_minima, temp_maxima, humedad_minima, humedad_maxima, correos_alertas 
        FROM neveras_bodega 
        WHERE id_nevera = ${obj.id_nevera}`;
        const result = await this.Glb.builderSelectResponse(knex.raw(neveraQuery), true);
        return this.Glb.checkQueryAll(result, 'Error al obterner nevera', true);
    }

    async registrarTemperatura(obj: any) {
        // 3. Insertar el registro
        const query = knex('registros_temperatura_humedad')
        .insert({
            id_nevera: obj.id_nevera,
            temperatura: obj.temperatura,
            humedad: obj.humedad,
            observaciones: obj.observaciones, // Knex escapa esto automáticamente (Seguro)
            usuario_id: obj.usuarioId,
            fuera_rango_temperatura: obj.fueraRangoTemp,
            fuera_rango_humedad: obj.fueraRangoHum,
            fecha_registro: obj.fecha_hora // <--- Aquí agregas tu fecha
        })
        .returning('*');
        const result = await this.Glb.builderSelectResponse(query, true);
        return this.Glb.checkQueryAll(result, 'Error al insertar temperatura' , true);
    }

    async generarAlertas(obj) {
        const alertas = [];
        const { registro, temperatura, humedad, nevera } = obj;
        // Alerta por temperatura
        if (temperatura < nevera.temp_minima) {
            alertas.push({
                tipo: 'TEMPERATURA_BAJA',
                descripcion: `Temperatura muy baja: ${temperatura}°C (Mínima: ${nevera.temp_minima}°C)`,
                valor_medido: temperatura,
                valor_limite: nevera.temp_minima,
            });
        } else if (temperatura > nevera.temp_maxima) {
            alertas.push({
                tipo: 'TEMPERATURA_ALTA',
                descripcion: `Temperatura muy alta: ${temperatura}°C (Máxima: ${nevera.temp_maxima}°C)`,
                valor_medido: temperatura,
                valor_limite: nevera.temp_maxima,
            });
        }

        // Alerta por humedad
        if (humedad < nevera.humedad_minima) {
            alertas.push({
                tipo: 'HUMEDAD_BAJA',
                descripcion: `Humedad muy baja: ${humedad}% (Mínima: ${nevera.humedad_minima}%)`,
                valor_medido: humedad,
                valor_limite: nevera.humedad_minima,
            });
        } else if (humedad > nevera.humedad_maxima) {
            alertas.push({
                tipo: 'HUMEDAD_ALTA',
                descripcion: `Humedad muy alta: ${humedad}% (Máxima: ${nevera.humedad_maxima}%)`,
                valor_medido: humedad,
                valor_limite: nevera.humedad_maxima,
            });
        }

        // Insertar alertas en la base de datos
        for (const alerta of alertas) {
            const alertaSql = `
            INSERT INTO alertas_temperatura 
            (id_nevera, id_registro, tipo_alerta, descripcion, valor_medido, valor_limite, correos_enviados)
            VALUES (${registro.id_nevera}, ${registro.id_registro}, '${alerta.tipo}', '${alerta.descripcion}', 
                    ${alerta.valor_medido}, ${alerta.valor_limite}, '${nevera.correos_alertas}')
            RETURNING *`;

            await knex.raw(alertaSql);
            console.log(
                `🚨 Alerta generada: ${alerta.tipo} - ${alerta.descripcion}`
            );
        }

        // Aquí podrías agregar el envío de correos
        if (alertas.length > 0) {
            await this.enviarAlertasPorCorreo(alertas, nevera.correos_alertas);
        }
    }

    async enviarAlertasPorCorreo(alertas: any[], correos: string) {
        console.log(`📧 Enviando alertas a: ${correos}`);

        // Aquí integrarías tu servicio de correo
        // Por ejemplo: nodemailer, SendGrid, etc.

        for (const alerta of alertas) {
            console.log(`➡️ Alerta para enviar: ${alerta.descripcion}`);
        }

        // TODO: Implementar el envío real de correos
    }

    // async consultarAlertasPendientes() {
    //     const sq = `
    //     SELECT a.*, n.codigo_nevera, n.descripcion, n.ubicacion
    //     FROM alertas_temperatura a
    //     JOIN neveras_bodega n ON a.id_nevera = n.id_nevera
    //     WHERE a.enviada = false
    //     ORDER BY a.fecha_alerta DESC`;

    //     const query = knex.raw(sq);
    //     const result = await this.Glb.builderSelectResponse(query, true);
    //     return this.Glb.checkQueryAll(
    //         result,
    //         'Error al consultar alertas',
    //         true
    //     );
    // }

    // async consultarHistorial(id_nevera: number) {
    //     const sq = `
    //         SELECT * FROM registros_temperatura_humedad
    //         WHERE id_nevera = ${id_nevera}
    //         ORDER BY fecha_registro DESC`;
    //     const query = knex.raw(sq);
    //     const result = await this.Glb.builderSelectResponse(query, true);
    //     return this.Glb.checkQueryAll(
    //         result,
    //         'Error al consultar historial',
    //         true
    //     );
    // }

    // async configurarNevera(config: any) {
    //     const {
    //         id_nevera,
    //         temp_minima,
    //         temp_maxima,
    //         humedad_minima,
    //         humedad_maxima,
    //     } = config;
    //     const sq = `
    //         UPDATE neveras_bodega
    //         SET temp_minima = ${temp_minima}, temp_maxima = ${temp_maxima},
    //             humedad_minima = ${humedad_minima}, humedad_maxima = ${humedad_maxima}
    //         WHERE id_nevera = ${id_nevera}
    //         RETURNING *`;
    //     const query = knex.raw(sq);
    //     const result = await this.Glb.builderSelectResponse(query, true);
    //     return this.Glb.checkQueryAll(
    //         result,
    //         'Error al configurar nevera',
    //         true
    //     )[0];
    // }

    // async marcarAlertaEnviada(id_registro: number) {
    //     const sq = `
    //         UPDATE registros_temperatura_humedad
    //         SET alerta_enviada = true, fecha_alerta_enviada = NOW()
    //         WHERE id_registro = ${id_registro}
    //         RETURNING *`;
    //     const query = knex.raw(sq);
    //     const result = await this.Glb.builderSelectResponse(query, true);
    //     return this.Glb.checkQueryAll(
    //         result,
    //         'Error al marcar alerta como enviada',
    //         true
    //     )[0];
    // }

    async listarNeverasDashboard(params: any) {
        const {
            empresaId,
            centroUtilidadId,
            bodegaId,
            fechaInicial,
            fechaFinal,
        } = params;

        let whereConditions = `
        WHERE n.estado = true
        AND n.empresa_id = '${empresaId}'
        AND n.centro_utilidad = '${centroUtilidadId}'
        AND n.bodega_id = '${bodegaId}'
    `;

        // ✅ AGREGAR FILTRO POR FECHA SI EXISTE
        if (fechaInicial && fechaFinal) {
            whereConditions += ` AND DATE(r.fecha_registro) BETWEEN '${fechaInicial} 00:00:00' AND '${fechaFinal} 23:59:59'`;
        } else if (fechaInicial) {
            whereConditions += ` AND DATE(r.fecha_registro) >= '${fechaInicial} 00:00:00'`;
        } else if (fechaFinal) {
            whereConditions += ` AND DATE(r.fecha_registro) <= '${fechaFinal}  23:59:59'`;
        } else if(params.filtro){
            whereConditions += ` AND (n.descripcion ILIKE '%${params.filtro}%' OR n.codigo_nevera ILIKE '%${params.filtro}%')`;
        }

        let sql = `
        SELECT 
            n.id_nevera,
            n.codigo_nevera,
            n.descripcion,
            n.ubicacion,
            n.temp_minima,
            n.temp_maxima,
            n.humedad_minima,
            n.humedad_maxima,
            r.temperatura,
            r.humedad,
            to_char(r.fecha_registro, 'YYYY-MM-DD HH24:MI:SS') AS fecha_registro,
            r.observaciones,
            r.fuera_rango_temperatura,
            r.fuera_rango_humedad
        FROM neveras_bodega n
        INNER JOIN registros_temperatura_humedad r ON r.id_nevera = n.id_nevera
        ${whereConditions}
        ORDER BY r.fecha_registro DESC
         `;

        if (params.pagina) {
            sql += ` limit ${params.pagina * Cnts.db.limit} offset ${
                (params.pagina - 1) * Cnts.db.limit
            }`;
        }

        const query = knex.raw(sql);
        const result = await this.Glb.builderSelectResponse(query, true);
        console.log('enviarAlertasPorCorreo ::::::::::::::', query.toString());
        
        return this.Glb.checkQueryAll(result, params.validar ? 'No se enconraron Nceveras': null);
    }
}
export default TemperaturasQuery;
