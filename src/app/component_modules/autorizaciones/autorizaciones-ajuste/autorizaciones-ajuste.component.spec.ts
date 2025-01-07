import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AutorizacionesAjusteComponent } from './autorizaciones-ajuste.component';

describe('AutorizacionesAjusteComponent', () => {
  let component: AutorizacionesAjusteComponent;
  let fixture: ComponentFixture<AutorizacionesAjusteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AutorizacionesAjusteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AutorizacionesAjusteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
