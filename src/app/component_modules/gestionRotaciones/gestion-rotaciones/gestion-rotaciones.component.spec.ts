import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { GestionRotacionesComponent } from './gestion-rotaciones.component';

describe('GestionRotacionesComponent', () => {
  let component: GestionRotacionesComponent;
  let fixture: ComponentFixture<GestionRotacionesComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ GestionRotacionesComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(GestionRotacionesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
