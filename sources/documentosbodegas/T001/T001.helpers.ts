import Global from '../../../global_helpers/global.helpers'
import { glob } from '../../../global_helpers/glob'
import T001Query from './T001.query'
import authenticationQuery from '../../authentication/authentication.query'

class I011Helper {

    Glb: Global
    T001Query: T001Query

    constructor() {
        this.Glb = new Global()
        this.T001Query= new T001Query()
    }

    athQry(): authenticationQuery { return new authenticationQuery() }

    async obtenerCentrosUtilidadEmpresa(obj){
        let athQry:authenticationQuery = this.athQry()
        let result = await athQry.obtenerCentrosUtilidadEmpresa(obj.empresaId)
        return result.rows
    }

    
    async obtenerBodegasEmpresaCentroUtilidad(obj){
        
        const empresa_id = obj['empresaId'];
        const centro_utilidad_id = obj['centroUtilidadId'];
        const login_id = obj['login_id'] || obj['usuarioId'];
        const empresa_id_perfil = obj['empresa_id_perfil'] || obj['empresaId'];

        let athQry:authenticationQuery = this.athQry()
        let result = await athQry.obtenerBodegasEmpresaCentroUtilidad(empresa_id, centro_utilidad_id, login_id, empresa_id_perfil)
        return result.rows
    }

}
export default I011Helper