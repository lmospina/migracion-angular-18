import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { verMovimientosAdministrador } from './ver-movimientos-administrador.component';

describe('verMovimientosAdministrador', () => {
  let component: verMovimientosAdministrador;
  let fixture: ComponentFixture<verMovimientosAdministrador>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ verMovimientosAdministrador ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(verMovimientosAdministrador);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
