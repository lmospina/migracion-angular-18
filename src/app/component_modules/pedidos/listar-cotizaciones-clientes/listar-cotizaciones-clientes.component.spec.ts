import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarCotizacionesClientesComponent } from './listar-cotizaciones-clientes.component';

describe('ListarCotizacionesClientesComponent', () => {
  let component: ListarCotizacionesClientesComponent;
  let fixture: ComponentFixture<ListarCotizacionesClientesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarCotizacionesClientesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarCotizacionesClientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
