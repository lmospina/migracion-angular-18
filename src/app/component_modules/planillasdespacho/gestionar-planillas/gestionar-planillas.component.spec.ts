import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionarPlanillasComponent } from './gestionar-planillas.component';

describe('GestionarPlanillasComponent', () => {
  let component: GestionarPlanillasComponent;
  let fixture: ComponentFixture<GestionarPlanillasComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GestionarPlanillasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GestionarPlanillasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
