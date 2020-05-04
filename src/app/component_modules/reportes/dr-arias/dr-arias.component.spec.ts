import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DrAriasComponent } from './dr-arias.component';

describe('DrAriasComponent', () => {
  let component: DrAriasComponent;
  let fixture: ComponentFixture<DrAriasComponent>;

  beforeEach(async(() => {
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
