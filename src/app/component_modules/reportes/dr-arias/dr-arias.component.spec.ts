import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrAriasComponent } from './dr-arias.component';

describe('DrAriasComponent', () => {
  let component: DrAriasComponent;
  let fixture: ComponentFixture<DrAriasComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DrAriasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DrAriasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
