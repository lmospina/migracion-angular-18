import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { Compras } from './agotado.component';

describe('Compras', () => {
  let component: Compras;
  let fixture: ComponentFixture<Compras>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ Compras ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(Compras);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
