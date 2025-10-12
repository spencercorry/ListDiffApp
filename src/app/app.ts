import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { InputList } from './input-list/input-list';
import { OutputList } from './output-list/output-list';

@Component({
  selector: 'app-root',
  imports: [InputList, OutputList],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected title = 'listDiffApp';
  listLeft: Set<string> = new Set<string>();
  listRight: Set<string> = new Set<string>();

  leftDiff: Set<string> = new Set<string>();
  rightDiff: Set<string> = new Set<string>();
  intersect: Set<string> = new Set<string>();

  clearCount = signal(0);

  onLeftListChange(list: Set<string>) {
    this.listLeft = list;
  }

  onRightListChange(list: Set<string>) {
    this.listRight = list;
  }

  onButtonPress() {
    [this.leftDiff, this.rightDiff, this.intersect] = this.compareSets(
      this.listLeft,
      this.listRight
    );
    console.log(this.leftDiff);
  }

  onClearPress() {
    this.listLeft = new Set<string>();
    this.listRight = new Set<string>();
    this.leftDiff = new Set<string>();
    this.rightDiff = new Set<string>();
    this.intersect = new Set<string>();
    this.clearCount.update((count) => count + 1);
  }

  compareSets(setLeft: Set<string>, setRight: Set<string>) {
    const leftdifference = new Set<string>(); //In left Set but not in the Right
    const rightdifference = new Set<string>(); // In Right Set but not in the Left
    const intersection = new Set<string>(); // In both sets

    for (const i of setLeft) {
      if (setRight.has(i)) {
        intersection.add(i);
      } else {
        leftdifference.add(i);
      }
    }

    for (const j of setRight) {
      if (!setLeft.has(j)) {
        rightdifference.add(j);
      }
    }
    return [leftdifference, rightdifference, intersection];
  }
}
