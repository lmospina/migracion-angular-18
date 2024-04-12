import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FacturarRecepcionesParcialesComponent } from './facturar-recepciones-parciales.component';

describe('FacturarRecepcionesParcialesComponent', () => {
  let component: FacturarRecepcionesParcialesComponent;
  let fixture: ComponentFixture<FacturarRecepcionesParcialesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FacturarRecepcionesParcialesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FacturarRecepcionesParcialesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
