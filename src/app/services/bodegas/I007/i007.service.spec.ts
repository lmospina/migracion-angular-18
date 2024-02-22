import { TestBed } from '@angular/core/testing';

import { I007Service } from './i007.service';

describe('I007Service', () => {
  let service: I007Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I007Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
