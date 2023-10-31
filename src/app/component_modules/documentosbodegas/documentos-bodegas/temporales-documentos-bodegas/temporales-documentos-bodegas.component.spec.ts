import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TemporalesDocumentosBodegasComponent } from './temporales-documentos-bodegas.component';

describe('TemporalesDocumentosBodegasComponent', () => {
  let component: TemporalesDocumentosBodegasComponent;
  let fixture: ComponentFixture<TemporalesDocumentosBodegasComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TemporalesDocumentosBodegasComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TemporalesDocumentosBodegasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
