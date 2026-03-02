import { Component, Input, Output, EventEmitter } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ProjectService } from '../../services/projectService/projects.service';
import { Router } from '@angular/router';
import { Location } from '@angular/common';

@Component({
  selector: 'app-project-delete-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './project-delete-modal.component.html'
})
export class ProjectDeleteModalComponent {
  @Input() projectId: number | null = null;
  @Input() visible = false;
  @Output() closed = new EventEmitter<void>();
  @Output() deleted = new EventEmitter<void>();

  constructor(private projectService: ProjectService, private router: Router, private location: Location) { }

  closeModal() {
    this.closed.emit();
  }

  confirmDelete() {
    if (!this.projectId) return;
    this.projectService.deleteProject(this.projectId).subscribe({
      next: () => {
        this.deleted.emit();  // parent rifreskon listën
        this.closeModal();     // parent mbyll modal
      },
      error: (err) => console.error(err),
    });
  }
  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }
}