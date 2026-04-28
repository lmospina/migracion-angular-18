import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { RutaNoAutorizadaContenedor } from './ruta-no-autorizada-contenedor.component';

describe('RutaNoAutorizadaContenedor', () => {
  let component: RutaNoAutorizadaContenedor;
  let fixture: ComponentFixture<RutaNoAutorizadaContenedor>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RutaNoAutorizadaContenedor ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RutaNoAutorizadaContenedor);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
