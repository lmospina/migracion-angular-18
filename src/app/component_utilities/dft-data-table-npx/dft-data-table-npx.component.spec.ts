import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { DftDataTableNPXComponent } from './dft-data-table-npx.component';

describe('DftDataTableNPXComponent', () => {
  let component: DftDataTableNPXComponent;
  let fixture: ComponentFixture<DftDataTableNPXComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ DftDataTableNPXComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(DftDataTableNPXComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
