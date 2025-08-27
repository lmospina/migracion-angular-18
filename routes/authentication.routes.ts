import { Router } from 'express';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
const Authentication: AuthenticationController = new AuthenticationController();
const wrap: object = { ctrl: Authentication, file: 'Authentication' };

//RUTA DEL BUILD
router.route('/')
    .get((req: any, res: any) => tcWrapper(Authentication.frontEnd, wrap, req, res)());

router.route('/forgot-password')
    .get((req: any, res: any) => tcWrapper(Authentication.forgotPassword, wrap, req, res)());

router.route('/obtenerEmpresasAll')
    .get((req: any, res: any) => tcWrapper(Authentication.obtenerEmpresas, wrap, req, res)());

router.route('/obtenerBodegasCentrosUtilidadEmpresa')
    .get((req: any, res: any) => tcWrapper(Authentication.obtenerBodegasCentrosUtilidadEmpresa, wrap, req, res)());

router.route('/enviarClaveTemporal')
    .get((req: any, res: any) => tcWrapper(Authentication.enviarClaveTemporal, wrap, req, res)());

router.route('/ClaveTemporalCambiarPassword')
    .post((req: any, res: any) => tcWrapper(Authentication.ClaveTemporalCambiarPassword, wrap, req, res)());

router.route('/cambiarPassword')
    .post((req: any, res: any) => tcWrapper(Authentication.cambiarPassword, wrap, req, res)());

router.route('/login')
    .post((req: any, res: any) => tcWrapper(Authentication.login2, wrap, req, res)());

router.route('/logout')
    .get((req: any, res: any) => tcWrapper(Authentication.logout, wrap, req, res)());

router.route('/cerrarSesiones')
    .post((req: any, res: any) => tcWrapper(Authentication.cerrarSesiones, wrap, req, res)());

router.route('/register')
    .get((req: any, res: any, next: any) => Authentication.validarSesion(req, res, next),
        (req: any, res: any) => tcWrapper(Authentication.register, wrap, req, res)());

router.route('/obtenerEmpresas')
    .get((req: any, res: any, next: any) => Authentication.validarSesion(req, res, next),
        (req: any, res: any) => tcWrapper(Authentication.obtenerEmpresasUsuario, wrap, req, res)());


router.route('/obtenerParametrizacionUsuario')
    .get((req: any, res: any, next: any) => Authentication.validarSesion(req, res, next),
        (req: any, res: any) => tcWrapper(Authentication.obtenerParametrizacionUsuario, wrap, req, res)());

router.route('/obtenerCentrosUtilidadEmpresa')
    .get((req: any, res: any, next: any) => Authentication.validarSesion(req, res, next),
        (req: any, res: any) => tcWrapper(Authentication.obtenerCentrosUtilidadEmpresa, wrap, req, res)());

router.route('/obtenerCentrosUtilidadUsuario')
    .get((req: any, res: any, next: any) => Authentication.validarSesion(req, res, next),
        (req: any, res: any) => tcWrapper(Authentication.obtenerCentrosUtilidadUsuario, wrap, req, res)());

router.route('/obtenerCentrosUtilidadUsuarioEmpresa')
    .get((req: any, res: any, next: any) => Authentication.validarSesion(req, res, next),
        (req: any, res: any) => tcWrapper(Authentication.obtenerCentrosUtilidadUsuarioEmpresa, wrap, req, res)());

router.route('/obtenerBodegasEmpresaCentroUtilidad')
    .get((req: any, res: any, next: any) => Authentication.validarSesion(req, res, next),
        (req: any, res: any) => tcWrapper(Authentication.obtenerBodegasEmpresaCentroUtilidad, wrap, req, res)());

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));

export default router;
