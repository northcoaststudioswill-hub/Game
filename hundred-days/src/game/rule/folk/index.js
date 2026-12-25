/** Stand-in until wt/folk is merged: the people of each city (sentries, the bell, the carrying, who greets her how). */
export class Folk {
  constructor(rule) { this.rule = rule; }
  mood() { return 'plain'; }
  override() { return null; }
  update() {} newDay() {} cancel() {} change() {} interactables() {}
}
