import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CambiarMedicamentoComponent } from './cambiar-medicamento.component';

describe('CambiarMedicamentoComponent', () => {
  let component: CambiarMedicamentoComponent;
  let fixture: ComponentFixture<CambiarMedicamentoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CambiarMedicamentoComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CambiarMedicamentoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
