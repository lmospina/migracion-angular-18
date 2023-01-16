import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CrearCotizacionesComponent } from './crear-cotizaciones.component';

describe('CrearCotizacionesComponent', () => {
  let component: CrearCotizacionesComponent;
  let fixture: ComponentFixture<CrearCotizacionesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CrearCotizacionesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CrearCotizacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
