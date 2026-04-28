import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { FormulaExternaComponent } from './formulaExterna.component';

describe('FormulaExternaComponent', () => {
  let component: FormulaExternaComponent;
  let fixture: ComponentFixture<FormulaExternaComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ FormulaExternaComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(FormulaExternaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
