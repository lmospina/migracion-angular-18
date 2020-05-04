import { async, ComponentFixture, TestBed } from '@angular/core/testing';

import { AdministracionModulosComponent } from './administracion-modulos.component';

describe('AdministracionModulosComponent', () => {
  let component: AdministracionModulosComponent;
  let fixture: ComponentFixture<AdministracionModulosComponent>;

  beforeEach(async(() => {
    TestBed.configureTestingModule({
      declarations: [ AdministracionModulosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AdministracionModulosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
