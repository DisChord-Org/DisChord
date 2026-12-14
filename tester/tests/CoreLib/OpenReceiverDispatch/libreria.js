export default {
    elementos: [],
    claves() {
        return 'claves de la libreria';
    },
    filtrar() {
        return this;
    },
    mapear() {
        return this;
    },
    unir(separador) {
        return `cadena propia ${separador}`;
    },
    lista(iterable) {
        return [...iterable].join();
    }
};
