import { Directive,Input,OnInit,TemplateRef,ViewContainerRef } from '@angular/core';
import { Auth } from '../auth/service/auth';

@Directive({
  selector: '[appPermission]',
  standalone:true,
})

export class Permission implements OnInit {
  
  @Input('appPermission') permission!: string| null;

  constructor(
    private templateRef: TemplateRef<any>,
    private viewContainer: ViewContainerRef,
    private authService: Auth
  ) {}

  ngOnInit(): void {
    // null means no restriction — always show
    const canShow = !this.permission || this.authService.hasPermission(this.permission);

    if (canShow) {
      this.viewContainer.createEmbeddedView(this.templateRef);
    } else {
      this.viewContainer.clear();
    }
  }
}
