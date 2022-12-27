import { ColumnMode } from '../../../node_modules/@swimlane/ngx-datatable/bundles/swimlane-ngx-datatable.umd';

export const Tabla = {
    resizeTable(time: number) {
        setTimeout(() => window.dispatchEvent(new Event('resize')), time);
    },
    ColumnMode: ColumnMode,
    scrollH: false,
    administrarColumnas: { width_tabla : "100%", display_menu : "none" },
    columnas: { cols: [], allColumns: [] }
} as const;
