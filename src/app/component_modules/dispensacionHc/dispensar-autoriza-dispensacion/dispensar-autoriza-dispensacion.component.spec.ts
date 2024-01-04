import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DispensarAutorizaDispensacionComponent } from './dispensar-autoriza-dispensacion.component';

describe('DispensarAutorizaDispensacionComponent', () => {
  let component: DispensarAutorizaDispensacionComponent;
  let fixture: ComponentFixture<DispensarAutorizaDispensacionComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DispensarAutorizaDispensacionComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DispensarAutorizaDispensacionComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
