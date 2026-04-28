import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensacionHcComponent } from './dispensacion-hc.component';

describe('DispensacionHcComponent', () => {
  let component: DispensacionHcComponent;
  let fixture: ComponentFixture<DispensacionHcComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DispensacionHcComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DispensacionHcComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
