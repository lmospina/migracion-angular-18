import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DftAlertMessageOneBtnComponent } from './dft-alert-message-one-btn.component';

describe('DftAlertMessageOneBtnComponent', () => {
  let component: DftAlertMessageOneBtnComponent;
  let fixture: ComponentFixture<DftAlertMessageOneBtnComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DftAlertMessageOneBtnComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftAlertMessageOneBtnComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
