import { Component, Input, Output, EventEmitter, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../services/projectService/projects.service';
import { UserService } from '../../services/userService/users.service';
import { Location } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-project-update-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-update-modal.component.html'
})
export class ProjectUpdateModalComponent {
  @Input() project: any = {};
  @Input() visible = false;
  @Output() closed = new EventEmitter<void>();
  @Output() updated = new EventEmitter<void>();
  @Input() projectId!: number;  // 🔹 Kjo merr vetëm ID
  managers: any[] = []; // ✅ Lista e menaxherëve

  constructor(private projectService: ProjectService,
    private userService: UserService,
    private location: Location,
    private router: Router
  ) { }
  ngOnChanges(changes: SimpleChanges) {

    if (changes['projectId'] && this.projectId) {
      this.loadProject(this.projectId);
      console.log("this.projectId", this.projectId)
      console.log(this.projectId)
    }

    this.loadManagers();
  }

  // loadProject(id: number) {
  //   this.projectService.getProjectById(id).subscribe(res => {
  //     if (res.success) {
  //       this.project = res.project;

  //       // Nëse menaxherët janë ngarkuar tashmë, cakto manager_id
  //       if (this.managers.length > 0 && this.project.manager_name) {
  //         const manager = this.managers.find(m => m.name === this.project.manager_name);
  //         if (manager) {
  //           this.project.manager_id = manager.user_id;
  //         }
  //       }
  //     }
  //   });

  // }
  loadProject(id: number) {
    this.projectService.getProjectById(id).subscribe(
      res => {
        if (res.success) {
          this.project = res.project;

          // Nëse menaxherët janë ngarkuar tashmë, cakto manager_id
          if (this.managers.length > 0 && this.project.manager_name) {
            const manager = this.managers.find(
              m => m.name === this.project.manager_name
            );
            if (manager) {
              this.project.manager_id = manager.user_id;
            }
          }
        }
      },
      error => {
        if (error.status === 403) {
          // 🚫 Forbidden → ridrejtim
          this.router.navigate(['/dashboard/projects']);
        } else {
          console.error('Error fetching project:', error);
        }
      }
    );
  }

  loadManagers() {
    let roleToFetch = 'manager'; // default

    // Nëse projectId === 1, marrim vetëm HRManagement
    if (this.projectId === 1) {
      roleToFetch = 'HRManagement';
    }

    console.log("roleToFetch", roleToFetch)
    // Thirrja në backend për të marrë përdoruesit me rolin e përshtatshëm
    this.userService.getUsersByRole([roleToFetch]).subscribe(res => {
      if (res.success) {
        this.managers = res.users;

        // Nëse projekti është tashmë ngarkuar (update), cakto manager_id
        if (this.project?.manager_name) {
          const manager = this.managers.find(m => m.name === this.project.manager_name);
          if (manager) {
            this.project.manager_id = manager.user_id;
          }
        }
      }
    });
  }

  closeModal() { this.closed.emit(); }
  saveChanges() {
    if (!this.project.manager_id) {
      alert('Please select a manager before saving.');
      return;
    }

    this.projectService.updateProject(this.project.project_id, this.project).subscribe({
      next: () => {
        this.updated.emit();
        this.closeModal();
      },
      error: (err) => {
        console.error("Update project error:", err);

        let msg = '';

        // 1️⃣ Mesazhi i thjeshtë nga backend
        if (err.error?.message) {
          msg += err.error.message + '\n';
        }

        // 2️⃣ Objekti me errors (key → message)
        if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
          for (const key in err.error.errors) {
            msg += err.error.errors[key] + '\n';
          }
        }

        // 3️⃣ Array me errors
        if (Array.isArray(err.error?.errors)) {
          err.error.errors.forEach((e: any) => msg += e + '\n');
        }

        // 4️⃣ String fallback
        if (!msg.trim()) {
          msg = 'Failed to update project. Please try again.';
        }

        alert(msg.trim());
      }
    });
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }

}
