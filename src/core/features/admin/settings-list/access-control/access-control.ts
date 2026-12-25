import { Component,ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Auth } from '../../../../../app/auth/service/auth';
import { Router } from '@angular/router';

interface PagePermission {
  page: string;
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

@Component({
  selector: 'app-access-control',
  imports: [CommonModule,FormsModule],
  templateUrl: './access-control.html',
  styleUrl: './access-control.css',
})

export class AccessControl {

  roles: string[] = [];
  selectedRole: string = '';
  permissions: PagePermission[] = [];

  loading = false;
  saving  = false;
  tableVisible = true;
  pageVisible = false;
 
  toastMsg                        = '';
  toastType: 'success' | 'error'  = 'success';
  toastVisible                    = false;
  private toastTimer: any         = null;
 

  constructor(private auth:Auth, private router: Router,private cdr: ChangeDetectorRef){}

   ngOnInit() {
     setTimeout(() => {
      this.pageVisible = true;
      this.cdr.detectChanges();
     }, 50);
     this.loadRoles();
  }
 
  onRoleChange() {
    // fade out first
     this.tableVisible = false;

     setTimeout(() => {
        this.permissions = [];
        this.loadPermissions();
     }, 300); // wait for fade out to complete
  }
 
  loadPermissions() {
    this.loading = true;
 
    this.auth.getPermissions(this.selectedRole).subscribe({
      next: (res: any) => {
        this.loading = false;

        if (res.error === 'Only Admin can access') {
          this.router.navigate(['/login']);
          return;
        }

        if (res.permissions) {
          /*------backend-----
          this.permissions = res.permissions.map((p: any) => ({
            page:   p.page,
            view:   p.view,
            create: p.create,
            edit:   p.edit,
            delete: p.delete
          }));*/

          this.permissions = Object.entries(res.permissions).map(([page, perms]: [string, any]) => ({
                   page,
                   view:   perms.view,
                   create: perms.create,
                   edit:   perms.edit,
                   delete: perms.delete
           }));
        }
       
        setTimeout(() => {
          this.tableVisible = true;
           this.cdr.detectChanges();
        }, 50);

         this.cdr.detectChanges();
      },

      error: (err: any) => {
        this.loading = false;
        this.tableVisible = true;

        if (err.status === 403) {
        this.router.navigate(['/unauthorized']);
        return;
        }

        this.showToast('Failed to load permissions.', 'error');
        this.cdr.detectChanges();
      }
    });
  }
 
  loadRoles() {

     this.loading = true;

     this.auth.getRoles().subscribe({
        next: (res: any) => {

        // get role names and remove Admin
        this.roles = res.roles
           /*.map((r: any) => r.name) */
           .filter((role: string) => role.toLowerCase() !== 'admin');

        //  set default role
        if (this.roles.length > 0) {
           this.selectedRole = this.roles[0];
           // load permissions for default role
           this.loadPermissions();
        }

          this.loading = false;
          this.cdr.detectChanges();
      },
      error: () => {
         this.loading = false;
         this.showToast('Failed to load roles', 'error');
       }
      });
    }


  saveChanges() {
    this.saving = true;
 
    this.auth.updatePermissions(this.selectedRole, this.permissions).subscribe({
      next: (res: any) => {
        this.saving = false;

        if (res.error === 'Only Admin can access') {
        this.router.navigate(['/login']);
        return;
        }

        if (res.message === 'Permissions updated successfully') {
          this.showToast('Permissions saved!', 'success');
        } else {
          this.showToast(res.error || 'Save failed.', 'error');
        }
        this.cdr.detectChanges();
      },
      error: (err: any) => {
        this.saving = false;
        if (err.status === 403) {
        this.router.navigate(['/login']);
        return;
        }
        this.showToast('Something went wrong.', 'error');
        this.cdr.detectChanges();
      }
    });
  }
 
  showToast(msg: string, type: 'success' | 'error', duration = 3000) {
    if (this.toastTimer) clearTimeout(this.toastTimer);
    this.toastMsg     = msg;
    this.toastType    = type;
    this.toastVisible = true;
    this.cdr.detectChanges();
    this.toastTimer = setTimeout(() => {
      this.toastVisible = false;
      this.cdr.detectChanges();
    }, duration);
  }

  goBack() {
    this.pageVisible = false;
    setTimeout(() => {
       this.router.navigate(['/admin/settings']);
    }, 400);
  }

  logout(): void {
    this.auth.logout();
    document.body.classList.add('page-logout-transition');
    setTimeout(() => {
      this.router.navigate(['/login']).then(() => {
        document.body.classList.remove('page-logout-transition');
      });
    }, 240);
  }


}
