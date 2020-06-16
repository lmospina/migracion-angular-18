const Texto = {
    capitalize: (text) => {
        return text.replace(/(^|\s)([a-z])/g, function (m, p1, p2) { return p1 + p2.toUpperCase(); });
    },
    obtenerUrlParametros: (urlString, parametros) => {
        var url = new URL(urlString);
        url.search = new URLSearchParams(parametros).toString();
        //console.log(url.href);
        return url.href;
    }
}
export default Texto;