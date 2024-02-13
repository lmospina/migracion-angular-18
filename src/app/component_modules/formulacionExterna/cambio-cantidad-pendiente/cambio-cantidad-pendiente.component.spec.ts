import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CambioCantidadPendienteComponent } from './cambio-cantidad-pendiente.component';

describe('CambioCantidadPendienteComponent', () => {
  let component: CambioCantidadPendienteComponent;
  let fixture: ComponentFixture<CambioCantidadPendienteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CambioCantidadPendienteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CambioCantidadPendienteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
