import { TestBed } from '@angular/core/testing';

import { Asc1Service } from './asc1.service';

describe('Asc1Service', () => {
  let service: Asc1Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(Asc1Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
