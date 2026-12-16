const { HomePage } = require('../../PageObject/trains/HomePage');

class TrainSearchActions extends HomePage {
  constructor(page, screenshotDir) {
    super(page, screenshotDir);
  }
}

module.exports = { TrainSearchActions, HomePage };
