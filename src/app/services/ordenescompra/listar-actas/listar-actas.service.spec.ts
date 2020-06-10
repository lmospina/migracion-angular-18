import { TestBed } from '@angular/core/testing';

import { ListarActasService } from './listar-actas.service';

describe('ListarActasService', () => {
  let service: ListarActasService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ListarActasService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
