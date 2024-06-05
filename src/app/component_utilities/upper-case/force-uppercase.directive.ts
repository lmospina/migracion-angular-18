import { Directive, HostListener, ElementRef } from '@angular/core';

@Directive({
  selector: '[appForceUppercase]'
})
export class ForceUppercaseDirective {
  constructor(private el: ElementRef) {}

  @HostListener('input', ['$event']) onInput(event: Event): void {
    this.el.nativeElement.value = this.el.nativeElement.value.toUpperCase();
  }
}
