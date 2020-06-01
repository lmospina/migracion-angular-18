import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionarPlanillasFarmaciasComponent } from './gestionar-planillas-farmacias.component';

describe('GestionarPlanillasFarmaciasComponent', () => {
  let component: GestionarPlanillasFarmaciasComponent;
  let fixture: ComponentFixture<GestionarPlanillasFarmaciasComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ GestionarPlanillasFarmaciasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GestionarPlanillasFarmaciasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
