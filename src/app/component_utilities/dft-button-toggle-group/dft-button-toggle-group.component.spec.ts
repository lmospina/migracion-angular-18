import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DftButtonToggleGroupComponent } from './dft-button-toggle-group.component';

describe('DftButtonToggleGroupComponent', () => {
  let component: DftButtonToggleGroupComponent;
  let fixture: ComponentFixture<DftButtonToggleGroupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DftButtonToggleGroupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DftButtonToggleGroupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
