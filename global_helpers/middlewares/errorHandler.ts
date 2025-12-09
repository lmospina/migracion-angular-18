import Global from '../../global_helpers/global.helpers';
import { glob } from '../../global_helpers/glob';
const global:Global  = new Global();
//Se hace de estar fotma para que todas la funciones sean llamadas mediante esta y asi todas las funciones tengan un try catch
//por alguna razon al hacer el llamado de esta forma en el metodo al que llama se pierde el this po lo cual, por el momento toca envirle una instacia del controlador
const tcWrapper = function(f, wrap,req:any, res:any) {
    return async function() {
        try {
            //se hace un con un  await para que "espere" la ejecucinn y en coso de que e error entre al carch, ya que de lo contrario no lo hace
            await f.apply(wrap.ctrl, [req, res]);
        } catch(err:any) {
            if(!err.msg)
                global.registrarLog({data:err?.payload || err, req , archivo: wrap.file , tipo:'e' });
            if(glob.trx && !glob.trx.isCompleted()){
                console.log('Tiene transacción ----------------------------------------------');
                glob.trx.rollback();
            }
            let trx = global.getSValue('trx');
            // console.log('trx ::::::::::::::...', trx);
            if(trx){
                console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
                console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
                console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
                console.log('vamos biennnnnnnn ----------------------------------------------', trx.isCompleted());
                if(!trx.isCompleted())
                    trx.rollback();
            }
            console.log('err ----------------------------------------------', err.msg);
            console.log(err);
            console.log('err ----------------------------------------------', !err.msg);
            // let status = req.status ? req.status : 500;
            let status = err.status ? err.status : 500;
            let response:any = {error: true, status, msg: err?.msg ? err.msg : (err?.mssg ? err.mssg : 'Se ha presentado un error.')};
            if(err && err?.payload) response.payload = err.payload;
            //res.status(err.status || 500).send( err.message || 'Se ha presentado un error');
            res.status(status).send(global.r(response));
        }
    }
}
export default tcWrapper;




// Error handler middleware for async controller
/*
export class ErrorHandler {
    asyncHandler = fn => (req, res, next) => {
        console.log('sera que siiiiiiiiiiiiiiiiiiiiiiiiii');
        return Promise
            .resolve(fn(req, res, next))
            .catch(next);
    };
};

//como usarlo

//error: any = new ErrorHandler();
*/

/*
const asyncHandler = fn => (req, res, next) => {
    console.log('sera que siiiiiiiiiiiiiiiiiiiiiiiiii');
    return Promise
        .resolve(fn(req, res, next))
        .catch(next);
};
export default asyncHandler;
*/



/*
const handleResponse = (res, data) => res.status(200).send(data);
const handleError = (res:any, err:any = {}) => res.status(err.status || 500).send({error: err.message});

function promiseMiddleware() {
    console.log('A ve que pasa pues .........................................................');
  return (req,res,next) => {
    res.promise = (p) => {
      let promiseToResolve;
      if (p.then && p.catch) {
        promiseToResolve = p;
      } else if (typeof p === 'function') {
        promiseToResolve = Promise.resolve().then(() => p());
      } else {
        promiseToResolve = Promise.resolve(p);
      }
      console.log('si o no');
      return promiseToResolve
        .then((data) => handleResponse(res, data))
        .catch((e) => handleError(res, e));
    };

    return next();
  };
}


export default promiseMiddleware;
*/
