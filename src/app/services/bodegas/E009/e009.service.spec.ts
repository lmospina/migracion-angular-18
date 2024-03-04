import { TestBed } from '@angular/core/testing';

import { E009Service } from './e009.service';

describe('E009Service', () => {
  let service: E009Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(E009Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
