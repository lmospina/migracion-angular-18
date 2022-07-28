const Texto:any = {
    capitalize: (text) => {
        return text.replace(/(^|\s)([a-z])/g, function (m, p1, p2) { return p1 + p2.toUpperCase(); });
    },
    obtenerUrlParametros: (urlString, parametros) => {
        var url = new URL(urlString);
        url.search = new URLSearchParams(parametros).toString();
        //console.log(url.href);
        return url.href;
    },
    recortarTexto: (texto) => {
        console.log(texto.length)
        return (texto.length > 13 && texto.length < 16)?texto:((texto.length > 13)?`${texto.substr(0,13)}...`:texto);
      }
}
export default Texto;
