import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { DftSelectSearchNgxComponent } from './dft-select-search-ngx.component';

describe('DftSelectSearchNgxComponent', () => {
  let component: DftSelectSearchNgxComponent;
  let fixture: ComponentFixture<DftSelectSearchNgxComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ DftSelectSearchNgxComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftSelectSearchNgxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
