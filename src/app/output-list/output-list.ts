import { Component, Input } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-output-list',
  imports: [FormsModule],
  templateUrl: './output-list.html',
  styleUrl: './output-list.css',
})
export class OutputList {
  @Input({ required: true }) id: string = '';
  @Input({ required: true }) content: Set<string> = new Set<string>();
  @Input({ required: true }) setSize: number = 0;

  get formatOutput() {
    return Array.from(this.content).join('\n');
  }
}
