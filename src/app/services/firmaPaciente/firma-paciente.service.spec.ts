import { TestBed } from '@angular/core/testing';

import { FirmaPacienteService } from './firma-paciente.service';

describe('FirmaPacienteService', () => {
  let service: FirmaPacienteService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(FirmaPacienteService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
