import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificarContratosComponent } from './modificar-contrato.component';

describe('ModificarContratoComponent', () => {
  let component: ModificarContratosComponent;
  let fixture: ComponentFixture<ModificarContratosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModificarContratosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificarContratosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
