import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { CajaGeneralComponent } from './caja-general.component';

describe('CajaGeneralComponent', () => {
  let component: CajaGeneralComponent;
  let fixture: ComponentFixture<CajaGeneralComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ CajaGeneralComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(CajaGeneralComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
