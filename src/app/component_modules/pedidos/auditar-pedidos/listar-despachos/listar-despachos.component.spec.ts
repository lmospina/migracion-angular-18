import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarDespachosComponent } from './listar-despachos.component';

describe('ListarDespachosComponent', () => {
  let component: ListarDespachosComponent;
  let fixture: ComponentFixture<ListarDespachosComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ListarDespachosComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListarDespachosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
