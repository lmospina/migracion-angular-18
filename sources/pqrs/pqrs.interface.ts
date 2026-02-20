// Interfaces para el módulo PQRS

export interface IPayload {
    _id: string;
    iat: number;
}

/*
export interface ICasoCliente extends ICaso {
    numero_identificacion: string;
    nombres: string;
    apellidos: string;
    telefono_celular: string;
    email: string;
    observacion: string;
    archivo?: string;
}

export interface IProductoCaso {
    producto_caso_id?: number;
    caso_id: number;
    fecha_recepcion: Date;
    tipo_documento: string;
    numero_documento: string;
    producto: string;
    cantidad_despachada: number;
    cantidad_recibida: number;
    novedad: string;
}*/

export interface IActualizacionCaso {
    actualizacion_id?: number;
    cerrar_caso?: boolean;
    id_caso: number;
    observacion: string;
    fecha_actualizacion?: Date;
    usuario_id: string;
    estado_codigo?: boolean;
    calificacionCaso: number;
}

export interface IFiltrosBusqueda {
    fecha_inicial?: string;
    fecha_final?: string;
    tipo_busqueda?: number; // 1: Código caso, 2: Descripción producto
    valor_busqueda?: string;
    empresa_id?: number;
    bodega_id?: number;
    estado?: string;
    responsable?: string;
    offset?: number;
    limit?: number;
}

export interface IResponsePaginado<T> {
    success: boolean;
    data: T[];
    total: number;
    offset: number;
    limit: number;
    message?: string;
}

export interface IResponseSimple<T> {
    success: boolean;
    data?: T;
    message: string;
}

export interface IBodega {
    bodega_id: number;
    nombre: string;
    empresa_id: number;
}

export interface ICategoria {
    categoria_id: number;
    nombre: string;
    descripcion?: string;
}

export interface IEstadoCaso {
    estado_id: number;
    nombre: string;
    descripcion?: string;
}

export interface IFuerza {
    fuerza_id: number;
    nombre: string;
}
