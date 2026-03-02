import { Directive, ElementRef, AfterViewInit } from '@angular/core';

@Directive({
  selector: 'label',

})
export class RequiredAsteriskDirective implements AfterViewInit {

  constructor(private el: ElementRef) { }

  ngAfterViewInit(): void {
    const label = this.el.nativeElement as HTMLLabelElement;
    const forAttr = label.getAttribute('for');

    if (!forAttr) return;

    const input = document.getElementById(forAttr) as HTMLInputElement;

    if (input && input.hasAttribute('required')) {
      const star = document.createElement('span');
      star.textContent = ' *';
      star.style.color = 'red';
      label.appendChild(star);
    }
  }
}
