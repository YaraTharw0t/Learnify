import { Component, Input } from '@angular/core';
import { AbstractControl } from '@angular/forms';

@Component({
  selector: 'app-err-msg',
  imports: [],
  templateUrl: './err-msg.html',
  styleUrl: './err-msg.scss',
})
export class ErrMsg {
@Input() control:AbstractControl | null = null
@Input() patternmsg :string = 'Password must start with an uppercase letter and not exceed 9 characters'
@Input() message: string = '';
}
