import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DftSelectDataComponent } from './dft-select-data.component';

describe('DftSelectDataComponent', () => {
  let component: DftSelectDataComponent;
  let fixture: ComponentFixture<DftSelectDataComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DftSelectDataComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DftSelectDataComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
