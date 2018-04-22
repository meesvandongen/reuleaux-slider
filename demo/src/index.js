import React, { Component } from 'react';
import { render } from 'react-dom';

import Slider from '../../src';

class Demo extends Component {
  state = {
    threeWay: true,
  }
  render() {
    return (
      <div>
        <h1>tri-slider Demo</h1>
          <button
            onClick={() => { this.setState({ threeWay: !this.state.threeWay }); }}
          >fds
          </button>
            <Slider
              isThreeWay={this.state.threeWay}
              onChange={(e) => { console.log(e); }}
            />
      </div>);
  }
}

render(<Demo />, document.querySelector('#demo'));
