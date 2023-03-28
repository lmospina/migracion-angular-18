import { Component, OnInit } from "@angular/core";
import { Router } from "@angular/router";

@Component({
    selector: 'app-listar-codificacion-productos',
    templateUrl: './listar-codificacion-productos.component.html',
    styleUrls: ['./listar-codificacion-productos.component.scss']
})

export class ListarCodificacionProductosComponent implements OnInit {

    titulos = ['Productos', 'prb1', 'prb3']
    index: any = 0;
    tabs: any[] = [];
    boolEmpresaSeleccionada: boolean = false
    empresaSeleccionada: any
    valueEmpresa: any
    buttonsEmpresa = [
        {
            name: 'COSMITET-FCIAS',
            id: '01',
            value: 0,
        },
        {
            name: 'DUANA & CIA LTDA.',
            id: '03',
            value: 0,
        },
        {
            name: 'BODEGA VIRTUAL DUANA',
            id: '05',
            value: 1,
        }
    ]
    
    constructor(
        private router: Router,
    ){}

    async ngOnInit() {
        this.tabs.push({ index: 0, title: 'Productos', tabKey: 'step1' });
        this.tabs.push({ index: 1, title: 'prb1', tabKey: 'step2' });
        this.tabs.push({ index: 2, title: 'prb3', tabKey: 'step3' });
    }

    tabChange(event) {
        const tab = this.tabs[event.index];
        this.index = event.index
    }

    validaEmpresaSeleccionada(event){
        if (event != null || event != undefined) {
            this.empresaSeleccionada = event.id
            this.valueEmpresa= event.value
            this.boolEmpresaSeleccionada = true

            let obj = {
                empresaSeleccionada: this.empresaSeleccionada,
                valueEmpresa: this.valueEmpresa
            }

            this.router.navigate(['/ordenescompra/#/ListarProductos'], {state: {data: obj}});

        }else{
            this.boolEmpresaSeleccionada = false
        }        
    }

    asignar(campo:string, $event){
        this[campo] = $event;
    }

}