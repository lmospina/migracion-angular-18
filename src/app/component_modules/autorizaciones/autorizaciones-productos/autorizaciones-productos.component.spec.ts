import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AutorizacionesProductosComponent } from './autorizaciones-productos.component';

describe('AutorizacionesProductosComponent', () => {
  let component: AutorizacionesProductosComponent;
  let fixture: ComponentFixture<AutorizacionesProductosComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AutorizacionesProductosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AutorizacionesProductosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
