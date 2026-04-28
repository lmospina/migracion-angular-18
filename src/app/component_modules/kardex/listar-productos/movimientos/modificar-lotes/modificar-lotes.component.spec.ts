import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { modificarLotes } from './modificar-lotes.component';

describe('modificarLotes', () => {
  let component: modificarLotes;
  let fixture: ComponentFixture<modificarLotes>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ modificarLotes ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(modificarLotes);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
