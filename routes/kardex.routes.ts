import { Router } from 'express';
import KardexController from '../sources/kardex/kardex.controller';
import AuthenticationController from '../sources/authentication/authentication.controller';
import tcWrapper from '../global_helpers/middlewares/errorHandler';

const router = Router();
// const OrdenesCompra:OrdenesCompraController = new OrdenesCompraController();
const Kardex: KardexController = new KardexController();
const wrap:object = {ctrl: Kardex, file: 'Kardex'};
const Authentication: AuthenticationController = new AuthenticationController();

router.route('/listarEmpresas')
    .get((req: any, res: any) => tcWrapper(Kardex.listarEmpresas, wrap, req, res)());

router.route('/listarExistenciasProducto')
    .get((req: any, res: any) => tcWrapper(Kardex.listarExistenciasProducto, wrap, req, res)());
    
router.route('/listarHomologacionProductos')
    .get((req: any, res: any) => tcWrapper(Kardex.listarHomologacionProductos, wrap, req, res)());
export default router;