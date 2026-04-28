import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DftSelectComponent } from './dft-select.component';

describe('DftSelectComponent', () => {
  let component: DftSelectComponent;
  let fixture: ComponentFixture<DftSelectComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DftSelectComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
