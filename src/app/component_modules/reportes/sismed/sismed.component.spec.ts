import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SismedComponent } from './sismed.component';

describe('SismedComponent', () => {
  let component: SismedComponent;
  let fixture: ComponentFixture<SismedComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SismedComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SismedComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
