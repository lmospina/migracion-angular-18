import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { SincronizacionDocumentosComponent } from './sincronizacion-documentos.component';

describe('SincronizacionDocumentosComponent', () => {
  let component: SincronizacionDocumentosComponent;
  let fixture: ComponentFixture<SincronizacionDocumentosComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ SincronizacionDocumentosComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(SincronizacionDocumentosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
