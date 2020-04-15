import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DftDatePickerComponent } from './dft-date-picker.component';

describe('DftDatePickerComponent', () => {
  let component: DftDatePickerComponent;
  let fixture: ComponentFixture<DftDatePickerComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DftDatePickerComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftDatePickerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
