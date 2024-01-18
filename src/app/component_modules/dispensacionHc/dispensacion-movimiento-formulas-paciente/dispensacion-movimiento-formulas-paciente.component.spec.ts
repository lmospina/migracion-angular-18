import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensacionMovimientoFormulasPacienteComponent } from './dispensacion-movimiento-formulas-paciente.component';

describe('DispensacionMovimientoFormulasPacienteComponent', () => {
  let component: DispensacionMovimientoFormulasPacienteComponent;
  let fixture: ComponentFixture<DispensacionMovimientoFormulasPacienteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispensacionMovimientoFormulasPacienteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispensacionMovimientoFormulasPacienteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
