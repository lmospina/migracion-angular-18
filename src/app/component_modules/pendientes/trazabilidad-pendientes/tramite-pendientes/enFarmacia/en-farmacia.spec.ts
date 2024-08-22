import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { EnFarmacia } from './en-farmacia.component';

describe('EnFarmacia', () => {
  let component: EnFarmacia;
  let fixture: ComponentFixture<EnFarmacia>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ EnFarmacia ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(EnFarmacia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
