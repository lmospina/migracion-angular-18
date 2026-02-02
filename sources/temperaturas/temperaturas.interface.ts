export interface Nevera {
    id_nevera: number;
    codigo_nevera: string;
    descripcion: string;
    ubicacion: string;
    empresa_id: string;
    centro_utilidad: string;
    bodega_id: string;
    temp_minima: number;
    temp_maxima: number;
    humedad_minima: number;
    humedad_maxima: number;
    alerta_correo: boolean;
    correos_alertas: string;
    estado: boolean;
}

export interface RegistroTemperatura {
    id_nevera: number;
    temperatura: number;
    humedad: number;
    usuario_id: number;
    observaciones?: string;
}

export interface Alerta {
    id_nevera: number;
    codigo_nevera: string;
    descripcion: string;
    ubicacion: string;
    tipo_alerta: string;
    valor_medido: number;
    valor_limite: number;
    fecha_registro: Date;
    correos_alertas: string;
}
