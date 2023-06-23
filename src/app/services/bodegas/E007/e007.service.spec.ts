import { TestBed } from '@angular/core/testing';

import { E007Service } from './e007.service';

describe('E007Service', () => {
  let service: E007Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(E007Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
