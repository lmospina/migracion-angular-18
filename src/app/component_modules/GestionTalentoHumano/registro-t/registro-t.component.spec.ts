import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { RegistroTComponent } from './registro-t.component';

describe('RegistroTComponent', () => {
  let component: RegistroTComponent;
  let fixture: ComponentFixture<RegistroTComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ RegistroTComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(RegistroTComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
