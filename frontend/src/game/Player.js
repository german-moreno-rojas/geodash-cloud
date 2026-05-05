export default class Player {
  constructor() {
    this.x = 0;
    this.y = 0;
  }

  jump() {
    this.y -= 10;
  }
}