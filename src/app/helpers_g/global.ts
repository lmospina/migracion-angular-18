import { Parser } from 'json2csv';

export const global = {
    modulo: {},
    empId: '',
    _regex: {
        celularCO: /^3\d{9}$/,
        fijoCO60: /^60\d{8}$/
    },
    obtenerPermiso(opciones: any, opcion: string) {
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
            console.log('El documento solicitado este :::::::::..', documento)
            documento = docuementos.find((el) => el.prefijo == documento);
            return documento;
        }
    },

    visualizarBASE64_old(base64String: any) {
        console.log("base64String>>>>>>>>>>>>>>>> ", base64String);

        if (!base64String) {
            console.error("No hay datos de PDF para mostrar.");
            return;
        }

        try {
            if (base64String.startsWith('data:application/pdf;base64,')) {
                base64String = base64String.replace('data:application/pdf;base64,', '');
            }
            //Se decodifica la cadena base64 en una cadena binaria
            const binaryString = window.atob(base64String);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }

            // Crea un Blob a partir de los datos binarios con el tipo MIME de PDF
            const blob = new Blob([bytes], { type: 'application/pdf' });

            // Crea una URL de objeto para el Blob
            const fileURL = URL.createObjectURL(blob);

            // Abre la URL en una nueva pestaña
            window.open(fileURL, '_blank');
        } catch (error) {
            console.error("Error al decodificar o mostrar el PDF:", error);
            alert("El formato del PDF (base64) no es válido y no se puede mostrar.");
        }
    },


    /**
 * Abre una cadena base64 (con o sin prefijo Data URI) en una nueva pestaña.
 * @param base64String El string de datos en base64.
 * @param mimeType El tipo MIME del archivo (ej: 'application/pdf', 'image/png').
 */
    visualizarBASE64(base64String: string, mimeType: string = 'application/pdf') {

        if (!base64String || !mimeType) {
            console.error("Faltan datos (base64 o tipo MIME) para mostrar.");
            alert("No se puede mostrar el archivo: faltan datos.");
            return;
        }

        try {
            // --- Manejo del prefijo Data URI ---
            // Si el string incluye "data:application/pdf;base64," o similar,
            // nos quedamos solo con los datos puros (después de la coma).
            let pureBase64 = base64String;
            const commaIndex = base64String.indexOf(',');
            if (commaIndex !== -1) {
                pureBase64 = base64String.substring(commaIndex + 1);
            }

            // Se decodifica la cadena base64 pura
            const binaryString = window.atob(pureBase64);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            }

            // Crea un Blob a partir de los datos binarios con el tipo MIME dinámico
            const blob = new Blob([bytes], { type: mimeType });

            // Crea una URL de objeto para el Blob
            const fileURL = URL.createObjectURL(blob);

            // Abre la URL en una nueva pestaña
            window.open(fileURL, '_blank');

            // Opcional: Revocar la URL después de un tiempo para liberar memoria
            // (el navegador suele hacerlo al cerrar la pestaña, pero es buena práctica)
            // setTimeout(() => URL.revokeObjectURL(fileURL), 10000);

        } catch (error) {
            console.error("Error al decodificar o mostrar el archivo:", error);
            alert("El formato del archivo (base64) no es válido y no se puede mostrar.");
        }
    },

    soloNumeros(valor: any): string {
        return (valor ?? '').toString().replace(/\D/g, '');
    },

    esCelularCO(valor: any): boolean {
        const v = this.soloNumeros(valor);
        return this._regex.celularCO.test(v);
    },

    esFijoCO60(valor: any): boolean {
        const v = this.soloNumeros(valor);
        return this._regex.fijoCO60.test(v);
    },

    validarTelefonoCO(valor: any, tipo: 'celular' | 'fijo'): { valido: boolean; limpio: string } {
        const limpio = this.soloNumeros(valor);
        const valido = tipo === 'celular' ? this._regex.celularCO.test(limpio) : this._regex.fijoCO60.test(limpio);
        return { valido, limpio };
    },

    bloquearTeclasCampoNum(evt: KeyboardEvent) {
        const invalid = ['-', '+', 'e', 'E'];
        if (invalid.includes(evt.key)) {
            evt.preventDefault();
        }
    },

    bloquearTeclaDiferenteDeNum(event: KeyboardEvent) {
        const charCode = event.which ? event.which : event.keyCode;
        if (charCode < 48 || charCode > 57) {
            event.preventDefault();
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


