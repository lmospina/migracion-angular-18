import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DepachoMultiple } from './multiple-despacho.component';

describe('DepachoMultiple', () => {
  let component: DepachoMultiple;
  let fixture: ComponentFixture<DepachoMultiple>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DepachoMultiple ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DepachoMultiple);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
