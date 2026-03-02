import { Component, OnInit, inject } from '@angular/core';
import { NgIf, NgFor } from '@angular/common';
import { ProjectsService } from '../services/projectService/projects.service';
import { Project } from '../../models/project';

@Component({
  selector: 'app-projects-list',
  standalone: true,
  imports: [NgIf, NgFor],
  template: `
    <div class="page">
      <h2>Projects</h2>
      <table *ngIf="projects?.length">
        <thead><tr><th>Name</th><th>Description</th></tr></thead>
        <tbody>
          <tr *ngFor="let p of projects">
            <td>{{p.name}}</td>
            <td>{{p.description || '-'}}</td>
          </tr>
        </tbody>
      </table>
      <p *ngIf="!projects?.length">No projects found.</p>
    </div>
  `
})
export class ProjectsListComponent implements OnInit {
  private svc = inject(ProjectsService);
  projects: Project[] = [];
  ngOnInit(){ this.svc.list().subscribe({ next: d => this.projects = d }); }
}
