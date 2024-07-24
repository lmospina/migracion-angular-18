import { TestBed } from '@angular/core/testing';

import { T001Service } from './t001.service';

describe('I011Service', () => {
  let service: T001Service;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(T001Service);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
