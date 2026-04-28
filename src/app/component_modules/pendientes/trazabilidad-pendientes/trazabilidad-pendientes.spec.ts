import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { TrazabilidadPendientesComponent } from './trazabilidad-pendientes.component';

describe('TrazabilidadPendientesComponent', () => {
  let component: TrazabilidadPendientesComponent;
  let fixture: ComponentFixture<TrazabilidadPendientesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ TrazabilidadPendientesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(TrazabilidadPendientesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
