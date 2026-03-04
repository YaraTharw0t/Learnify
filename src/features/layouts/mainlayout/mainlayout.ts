import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MianNavbar } from './components/main-navbar/main-navbar';

@Component({
  selector: 'app-mainlayout',
  imports: [RouterOutlet,MianNavbar],
  templateUrl: './mainlayout.html',
  styleUrl: './mainlayout.scss',
})
export class Mainlayout {

}
