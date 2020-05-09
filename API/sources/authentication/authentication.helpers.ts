import AuthenticationQuery from './authentication.query';
import Error from '../../global_helpers/error/error.helpers';

class AuthenticationHelper {
    AuthenticationQuery: AuthenticationQuery;
    Error: Error;

    constructor() {
        this.AuthenticationQuery = new AuthenticationQuery();
        this.Error = new Error();
    }

    async verifyUser(obj: any) {
        const response = await this.AuthenticationQuery.verifyCredentials(obj);
        let user:any = {};

        if (!response || !response.length) {
            const error = { msg: 'Credenciales incorrectas!', status: 401 };
            this.Error.generate(error);
        } else if (response.length > 1) {
            const error = { msg: 'Coincide más de un usuario en la validación de la clave!' };
            this.Error.generate(error);
        } else if (response.length === 1) {
            user = response[0];
        }

        if (!user.activo) {
            const error = { msg: 'Usuario inactivo!' };
            this.Error.generate(error);
        }

        return user;
    }

    async generarToken(obj: any) {

        return await true;
    }
}

export default AuthenticationHelper;