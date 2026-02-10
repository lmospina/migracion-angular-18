import { Router } from 'express';
import tcWrapper from '../../global_helpers/middlewares/errorHandler';
import I013Controller from '../../sources/documentosbodegas/I013/I013.controller';

const router = Router();
const I013:I013Controller = new I013Controller();
const wrap:object = {ctrl: I013, file: 'I013'};

router.route('/obtenerTiposIdPaciente')
    .get((req:any, res:any) => tcWrapper(I013.obtenerTiposIdPaciente, wrap, req, res)());

router.route('/buscarFormula')
    .get((req:any, res:any) => tcWrapper(I013.buscarFormula, wrap, req, res)());

router.route('/newDocTemp')
    .get((req:any, res:any) => tcWrapper(I013.newDocTemp, wrap, req, res)());

router.route('/deleteDocTemp')
    .get((req:any, res:any) => tcWrapper(I013.deleteDocTemp, wrap, req, res)());

router.route('/getDocTemp')
    .get((req:any, res:any) => tcWrapper(I013.getDocTemp, wrap, req, res)());

router.route('/createDoc')
    .get((req:any, res:any) => tcWrapper(I013.createDoc, wrap, req, res)());


router.route('*')
    .get((req:any, res:any) => res.send('Ruta inexistente'));

export default router;
