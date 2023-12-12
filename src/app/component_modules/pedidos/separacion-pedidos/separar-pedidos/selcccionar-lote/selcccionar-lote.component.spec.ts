import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SelcccionarLoteComponent } from './selcccionar-lote.component';

describe('SelcccionarLoteComponent', () => {
  let component: SelcccionarLoteComponent;
  let fixture: ComponentFixture<SelcccionarLoteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SelcccionarLoteComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SelcccionarLoteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
