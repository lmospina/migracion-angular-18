import { ComponentFixture, TestBed, waitForAsync } from '@angular/core/testing';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NgxDatatableModule } from '@swimlane/ngx-datatable';
import { NoopAnimationsModule } from '@angular/platform-browser/animations'; // Importante para evitar errores de animación
import { ListarOrdenesComponent } from './listar-ordenes.component';

describe('ListarOrdenesComponent', () => {
  let component: ListarOrdenesComponent;
  let fixture: ComponentFixture<ListarOrdenesComponent>;

  // 1. Cambiamos async por waitForAsync (estándar moderno)
  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarOrdenesComponent ],
      imports: [
        NoopAnimationsModule, // 2. Agregamos esto para que no fallen los componentes de Material
        MatToolbarModule,     // 3. Importamos el Toolbar que pide el HTML
        NgxDatatableModule    // 4. Importamos la tabla que pide el HTML
      ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarOrdenesComponent);
    component = fixture.componentInstance;

    // Si el componente recibe datos de un servicio,
    // podrías necesitar inicializar variables antes del detectChanges
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
