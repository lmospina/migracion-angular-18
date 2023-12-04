import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensarFormulaDetalleComponent } from './dispensar-formula-detalle.component';

describe('DispensarFormulaDetalleComponent', () => {
  let component: DispensarFormulaDetalleComponent;
  let fixture: ComponentFixture<DispensarFormulaDetalleComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispensarFormulaDetalleComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispensarFormulaDetalleComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
