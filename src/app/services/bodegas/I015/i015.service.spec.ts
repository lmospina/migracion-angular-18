import { TestBed } from '@angular/core/testing';

import { I015Service } from './i015.service';

describe('I015Service', () => {
  let service: I015Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(I015Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
