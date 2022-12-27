
class ErrorHelpers {
    errorBase:any;

    constructor() {
        this.errorBase = { status: 500, msg: 'Error provocado!', details: '' };
    }

    generate(err:any = {}) {
        if (typeof err !== 'object') { throw 'Generando un error con formato incorrecto!'; }

        const errorBase:any = this.errorBase;
        const errorEstaVacio = (Object.keys(err).length === 0);
        let error: any = {};

        if (errorEstaVacio) { error = errorBase; }
        else {
            error.msg     = err.msg     || errorBase.msg;
            error.status  = err.status  || errorBase.status;
            error.details = err.details || errorBase.details;
        }
        error.error = true;
        throw error;
    }
    format(err:any) {
        let error: any = {};

        if (typeof err !== 'object' || !err.hasOwnProperty('details')) {
            error = this.errorBase;
            error.msg = 'Error no controlado!';
            error.details = err.toString();
        } else { error = err; }

        return error;
    }
}

export default ErrorHelpers;
