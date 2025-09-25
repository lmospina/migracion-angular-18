import { Parser } from 'json2csv';

export const global = {
    modulo: {},
    empId: '',
    obtenerPermiso(opciones: any, opcion: string) {
        console.log("QUE LLEGA EN OBTENER PERMISO OPCIONES",opciones)
        console.log("QUE LLEGA EN OBTENER PERMISO OPCION", opcion)
        let opc = opciones.find(item => item.alias == opcion && item.estado_opcion_rol === '1');
        return opc ? true : false;
    },
    obtenerDocumentosDespacho(docuementos, emp, identificacionCliente, tipo, obj) {
        console.log('this.srvc.emp.empresa_id', emp.empresa_id, 'tipo', tipo);
        console.log('documento ::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::::', emp);
        if (emp?.empresa_id) {
            let medipol = ['901236226'];
            let documento: any;
            if (emp?.empresa_id == 'BQ')
                documento = 'EFB';
            else if (medipol.includes(identificacionCliente) || tipo == 2 && obj?.empresaId == 'BM')
                documento = 'EFM';
            else if (emp?.empresa_id == '03')
                documento = 'RBD';
            else if (tipo == 2)
                documento = 'EFC';
            else if (tipo == 1 && emp?.empresa_id == 'EC')
                documento = 'DCC';
            documento = docuementos.find((el) => el.prefijo == documento);
            return documento;
        }
    }
};


/**
    * Descripcion: Se encarga de validar el archivo cargado es el correcto
    * @param {any} fileList : el objeto con la informacion del archivo que se cargo al sistema
    * @param {string} formato : el fomato del archivo que se carga al sistema
    * @returns {Obj} respuesta : retorna un objeto con la informacion del archivo y la validacion de si es el correcto
*/
const upload: any = {

    fileList: (fileList: any, formato: string) => {
        let file;
        let respuesta;

        if (fileList.length == undefined) {
            file = fileList.target.files[0];
            respuesta = validaCargueArchivo(fileList, formato);
        } else {
            file = fileList[0];
            respuesta = validaCargueArchivo(fileList, formato);
        }

        return respuesta;
    }
}
export default upload;

function validaCargueArchivo(fileList, formato) {

    let files: any;
    let file: any;

    if (fileList.length == undefined) {
        file = fileList.target.files;
    } else {
        file = fileList;
    }


    if (fileList.length != 0 || fileList.length == undefined) {
        files = Object.keys(file).map(key => file[key]);

        // Verificar si se proporciona un formato para validar
        if (formato != null) {
            let extension = files[0].name.split('.').pop();
            if (extension == formato) {
                let obj = {
                    files: files,
                    valida: 1
                };
                return obj;
            } else {
                let obj = {
                    files: [],
                    valida: 0
                };
                return obj;
            }
        } else {
            // Si no se proporciona formato, simplemente retornar los archivos
            let obj = {
                files: files,
                valida: 1
            };
            return obj;
        }
    } else {
        let obj = {
            files: [],
            valida: 2
        };
        return obj;
    }
}



// function validaCargueArchivo(fileList, formato) {
//     let files;
//     let file;

//     if (fileList.length == undefined) {
//       file = fileList.target.files;
//     } else {
//       file = fileList;
//     }

//     if (fileList.length != 0 || fileList.length == undefined) {
//       files = Object.keys(file).map(key => file[key]);

//       // Verificar si se proporciona un formato para validar
//       if (formato) {
//         let extension = files[0].name.split('.').pop();
//         if (extension == formato) {
//           let obj = {
//             files: files,
//             valida: 1
//           };
//           return obj;
//         } else {
//           let obj = {
//             files: [],
//             valida: 0
//           };
//           return obj;
//         }
//       } else {
//         // Si no se proporciona formato, simplemente retornar los archivos
//         let obj = {
//           files: files,
//           valida: 1
//         };
//         return obj;
//       }
//     } else {
//       let obj = {
//         files: [],
//         valida: 2
//       };
//       return obj;
//     }
//   }


