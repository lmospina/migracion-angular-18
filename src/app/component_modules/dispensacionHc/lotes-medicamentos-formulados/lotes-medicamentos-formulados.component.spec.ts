import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LotesMedicamentosFormuladosComponent } from './lotes-medicamentos-formulados.component';

describe('LotesMedicamentosFormuladosComponent', () => {
  let component: LotesMedicamentosFormuladosComponent;
  let fixture: ComponentFixture<LotesMedicamentosFormuladosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LotesMedicamentosFormuladosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LotesMedicamentosFormuladosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
