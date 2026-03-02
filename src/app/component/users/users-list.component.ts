// import { Component, OnInit, inject } from '@angular/core';
// import { NgIf, NgFor } from '@angular/common';
// import { UsersService } from '../services/userService/users.service';
// import { User } from '../../models/user';

// @Component({
//   selector: 'app-users-list',
//   standalone: true,
//   imports: [NgIf, NgFor],
//   template: `
//     <div class="page">
//       <h2>Users</h2>
//         <table *ngIf="users?.length">
//         <thead><tr><th>Id Number</th><th>Name</th><th>Email</th><th>Role</th><th>Status</th></tr></thead>
//         <tbody>
//           <tr *ngFor="let u of users">
//             <td>{{u.iduser}}</td>
//             <td>{{u.name}}</td>
//             <td>{{u.email}}</td>
//             <td>{{u.role}}</td>
//             <td>{{ (u.user_status===1 || u.user_status===true) ? 'Active' : 'Inactive' }}</td>
//           </tr>
//         </tbody>
//       </table>

//       <p *ngIf="!users?.length">No users found.</p>
//     </div>
//   `,
//   styles:[`
//     .page{padding:16px; max-width:900px; margin:0 auto}
//     table{width:100%; border-collapse:collapse; margin-top:10px}
//     th,td{padding:8px; border-bottom:1px solid #eee; text-align:left}
//   `]
// })
// export class UsersListComponent implements OnInit {
//   private svc = inject(UsersService);
//   users: User[] = [];
//   ngOnInit(){ this.reload(); }
//   reload(){ this.svc.list().subscribe({ next: d => this.users = d }); }
// }
