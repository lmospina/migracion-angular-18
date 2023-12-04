import { Router } from 'express';
// import documentosbodegasController from '../sources/documentosbodegas/documentosbodegas.controller';
import dispensacionHCController from '../sources/dispensacionHC/dispensacionHC.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';


const router = Router();
const dispensacionHC: dispensacionHCController = new dispensacionHCController();
const wrap: object = { ctrl: dispensacionHC, file: 'dispensacionHC' };

router.route('/listarTipoDocumento')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarTipoDocumento, wrap, req, res)());
    
router.route('/listarFormulas')
    .get((req: any, res: any) => tcWrapper(dispensacionHC.listarFormulas, wrap, req, res)());

router.route('*')
    .get((req: any, res: any) => res.send('Ruta inexistente'));

// module.exports = router;
export default router;
