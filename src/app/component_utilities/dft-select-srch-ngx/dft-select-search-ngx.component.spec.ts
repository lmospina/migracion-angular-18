import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DftSelectSrchNgxComponent } from './dft-select-srch-ngx.component';

describe('DftSelectSearchNgxComponent', () => {
  let component: DftSelectSrchNgxComponent;
  let fixture: ComponentFixture<DftSelectSrchNgxComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DftSelectSrchNgxComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftSelectSrchNgxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
