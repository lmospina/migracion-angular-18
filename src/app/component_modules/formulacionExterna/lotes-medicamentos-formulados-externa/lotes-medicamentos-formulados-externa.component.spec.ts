import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LotesMedicamentosFormuladosExternaComponent } from './lotes-medicamentos-formulados-externa.component';

describe('LotesMedicamentosFormuladosExternaComponent', () => {
  let component: LotesMedicamentosFormuladosExternaComponent;
  let fixture: ComponentFixture<LotesMedicamentosFormuladosExternaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LotesMedicamentosFormuladosExternaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LotesMedicamentosFormuladosExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
