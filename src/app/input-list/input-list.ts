import {
  Component,
  Output,
  EventEmitter,
  Input,
  effect,
  input,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-input-list',
  imports: [FormsModule],
  templateUrl: './input-list.html',
  styleUrl: './input-list.css',
})
export class InputList {
  enteredText = '';
  listLength = 0;
  @Input({ required: true }) id!: string;
  @Output() list = new EventEmitter<Set<string>>();

  clearTrigger = input<number>(0);

  constructor() {
    effect(() => {
      this.clearTrigger();
      this.enteredText = '';
      this.listLength = 0;
    });
  }

  onTextChange(updatedText: string) {
    const filteredList = updatedText
      .split(/\r?\n/)
      .map((item) => item.trim())
      .filter((text) => text != '');

    const finalSet = new Set(filteredList);

    this.listLength = finalSet.size;

    this.list.emit(finalSet);
  }
}
