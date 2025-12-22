import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModalRegistrarTemperaturaComponent } from './modal-registrar-temperatura.component';

describe('ModalRegistrarTemperaturaComponent', () => {
    let component: ModalRegistrarTemperaturaComponent;
    let fixture: ComponentFixture<ModalRegistrarTemperaturaComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            declarations: [ModalRegistrarTemperaturaComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ModalRegistrarTemperaturaComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
