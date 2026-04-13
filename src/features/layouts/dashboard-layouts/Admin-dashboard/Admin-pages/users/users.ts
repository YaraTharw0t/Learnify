import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { UsersHeader } from './users-header/users-header';

@Component({
  selector: 'app-users',
  imports: [CommonModule, UsersHeader],
  templateUrl: './users.html',
  styleUrl: './users.scss',
})
export class Users {

}
