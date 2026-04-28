import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { AuditoriaContratosComponent } from './auditoria-contratos.component';

describe('AuditoriaContratosComponent', () => {
  let component: AuditoriaContratosComponent;
  let fixture: ComponentFixture<AuditoriaContratosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ AuditoriaContratosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(AuditoriaContratosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
