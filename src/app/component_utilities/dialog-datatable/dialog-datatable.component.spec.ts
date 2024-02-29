import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogDatatableComponent } from './dialog-datatable.component';

describe('DialogDatatableComponent', () => {
  let component: DialogDatatableComponent;
  let fixture: ComponentFixture<DialogDatatableComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DialogDatatableComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DialogDatatableComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
