import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FirmaPacienteComponent } from './firma-paciente.component';

describe('FirmaPacienteComponent', () => {
  let component: FirmaPacienteComponent;
  let fixture: ComponentFixture<FirmaPacienteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ FirmaPacienteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FirmaPacienteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
