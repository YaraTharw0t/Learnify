import { CommonModule } from '@angular/common';
import { Component, signal, ViewChild } from '@angular/core';
import { UsersHeader } from './users-header/users-header';
import { UserFilters } from './user-filters/user-filters';
import { UserTable } from './user-table/user-table';
import { UserStats } from './user-stats/user-stats';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, UsersHeader, UserFilters, UserTable, UserStats],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users {
  searchTerm = signal<string>('');
  roleFilter = signal<string>('All');
  statusFilter = signal<string>('All');

  @ViewChild(UserTable) userTable!: UserTable;

  onSuccess() {
    if (this.userTable) {
      this.userTable.fetchUsers();
    }
  }

  onSearch(value: string) {
    this.searchTerm.set(value);
  }

  onRoleChange(value: string) {
    this.roleFilter.set(value);
  }

  onStatusChange(value: string) {
    this.statusFilter.set(value);
  }
}
