import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensarFormulaComponent } from './dispensar-formula.component';

describe('DispensarFormulaComponent', () => {
  let component: DispensarFormulaComponent;
  let fixture: ComponentFixture<DispensarFormulaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispensarFormulaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispensarFormulaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
