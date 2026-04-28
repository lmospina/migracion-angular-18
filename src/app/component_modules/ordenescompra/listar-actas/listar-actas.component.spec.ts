import { waitForAsync, ComponentFixture, TestBed } from '@angular/core/testing';

import { ListarActasComponent } from './listar-actas.component';

describe('ListarActasComponent', () => {
  let component: ListarActasComponent;
  let fixture: ComponentFixture<ListarActasComponent>;

  beforeEach(waitForAsync(() => {
    TestBed.configureTestingModule({
      declarations: [ ListarActasComponent ]
    })
    .compileComponents();
  }));

  beforeEach(() => {
    fixture = TestBed.createComponent(ListarActasComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
