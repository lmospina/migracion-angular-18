import { Router } from 'express';
import tcWrapper from '../global_helpers/middlewares/errorHandler';
import firmaPacienteController from '../sources/firmaPaciente/firmaPaciente.controller';



const router = Router();
const firmaPaciente: firmaPacienteController = new firmaPacienteController();
const wrap: object = { ctrl: firmaPaciente, file: 'firmaPaciente' };

router.route('/buscarFormula')
    .get((req: any, res: any) => tcWrapper(firmaPaciente.buscarFormula, wrap, req, res)());

router.route('/verNovedadesEntrega')
    .post((req: any, res: any) => tcWrapper(firmaPaciente.verNovedadesEntrega, wrap, req, res)());

router.route('/traerMunicipioFarmacia')
    .get((req: any, res: any) => tcWrapper(firmaPaciente.traerMunicipioFarmacia, wrap, req, res)());

router.route('/ingresarNovedadEntrega')
    .post((req: any, res: any) => tcWrapper(firmaPaciente.ingresarNovedadEntrega, wrap, req, res)());

router.route('/guardarFirma')
    .post((req: any, res: any) => tcWrapper(firmaPaciente.guardarFirma, wrap, req, res)());

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;