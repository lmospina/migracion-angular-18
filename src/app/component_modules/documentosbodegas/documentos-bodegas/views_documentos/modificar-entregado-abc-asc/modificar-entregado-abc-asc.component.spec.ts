import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModificarEntregadoABCASCComponent } from './modificar-entregado-abc-asc.component';

describe('ModificarEntregadoABCASCComponent', () => {
  let component: ModificarEntregadoABCASCComponent;
  let fixture: ComponentFixture<ModificarEntregadoABCASCComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ModificarEntregadoABCASCComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ModificarEntregadoABCASCComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
