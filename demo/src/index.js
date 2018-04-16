import React, { Component } from 'react'
import { render } from 'react-dom'

import Example from '../../src'

class Demo extends Component {
  state = {
    threeWay: true,
  }
  render() {
    return <div>
      <h1>tri-slider Demo</h1>
      <button onClick={() => {this.setState({ threeWay: !this.state.threeWay })}} >fds</button>
      <Example isThreeWay={this.state.threeWay} />
    </div>
  }
}

render(<Demo />, document.querySelector('#demo'))
