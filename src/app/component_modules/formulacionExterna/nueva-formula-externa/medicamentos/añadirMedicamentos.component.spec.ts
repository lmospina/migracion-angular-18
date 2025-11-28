import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AñadirMedicamentosComponent } from './añadirMedicamentos.component';

describe('AñadirMedicamentosComponent', () => {
  let component: AñadirMedicamentosComponent;
  let fixture: ComponentFixture<AñadirMedicamentosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AñadirMedicamentosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AñadirMedicamentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
