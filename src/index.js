import React, { Component } from 'react'
import t from 'prop-types'

const clamp = (val, min, max) => {
  return val < min ? min : val > max ? max : val;
}
const clamp2D = ({ x, y }, minX, maxX, minY, maxY) => {
  return { x: clamp(x, minX, maxX), y: clamp(y, minY, maxY) }
}

export default class TriSlider extends Component {
  constructor() {
    super();
    this.slider = React.createRef();
  }
  static propTypes = {

  }
  static defaultProps = {
    knob: <div style={{
      width: 20,
      height: 20,
      background: '#ccc'
    }}></div>,
    size: 400
  }
  state = {
    isSliding: false,
    position: {
      x: 0,
      y: 0
    },

  }
  componentDidMount() {
    this.setState({ bounds: this.slider.current.getBoundingClientRect() })
  }
  onMouseDown = (e) => {
    this.onMouseMove(e)
    document.addEventListener('mouseup', this.onMouseUp);
    document.addEventListener('mousemove', this.onMouseMove);
    e.preventDefault();
  }
  onMouseUp = (e) => {
    document.removeEventListener('mouseup', this.onMouseUp);
    document.removeEventListener('mousemove', this.onMouseMove);
    e.preventDefault();
  }
  onMouseMove = (e) => {
    this.setState({
      position: clamp2D(this.relativeCoords(e), 0, this.props.size, 0, this.props.size)
    });
    e.preventDefault();
  }

  relativeCoords(event) {
    var bounds = event.target.getBoundingClientRect();
    var x = event.clientX - this.state.bounds.left;
    var y = event.clientY - this.state.bounds.top;
    return { x, y };
  }
  render() {
    let { size, style, knob } = this.props;
    return (
      <div style={{
        background: '#000',
        display: 'inline-block',
        position: 'relative',
        width: size,
        height: size,
        ...style
      }}
        ref={this.slider}
        onMouseDown={this.onMouseDown}
      >
        <div
          style={{
            position: 'absolute',
            left: this.state.position.x,
            top: this.state.position.y,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {knob}
        </div>
      </div>);
  }
}
