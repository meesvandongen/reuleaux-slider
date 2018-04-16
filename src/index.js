import React, { Component } from 'react'
import t from 'prop-types'

const clamp = (val, min, max) => {
  return val < min ? min : val > max ? max : val;
}
const clampTriangle = ({ x, y }, width, height) => {
  const horizontalSlice = getWidthForHeight(width, y, height)
  return {
    x: clamp(x, (width - horizontalSlice) / 2, (width - horizontalSlice) / 2 + horizontalSlice),
    y: clamp(y, 0, height)
  }
}
const getWidthForHeight = (maxWidth, currentHeight, maxHeight) => {
  return clamp(maxWidth * (currentHeight / maxHeight), 0, maxWidth);
}

const getValues = ({ x, y }, [[x1, y1], [x2, y2], [x3, y3]]) => {
  x -= x1
  y -= y1
  // console.log(x,y)
  // console.log(Math.sin(Math.PI - (Math.acos(y / x) + Math.PI / 6)) * (Math.sqrt(x ^ 2 + y ^ 2)))
  // console.log(y / x)
  return [
    Math.sin(Math.PI - (Math.acos(x / y) + Math.PI / 6)) * (Math.sqrt(x * x + y * y))
  ]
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
      background: '#ccc',
      borderRadius: '50%',
    }}></div>,
    size: 400,
    backgroundColor: '#666'
  }
  state = {
    position: {
      x: 0,
      y: 0
    },
  }
  getHeight = () => {
    return this.props.size * 0.866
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
      position: this.props.isThreeWay ? clampTriangle(this.relativeCoords(e), this.props.size, this.getHeight()) : {}
    });
    console.log(
      getValues(
        clampTriangle(
          this.relativeCoords(e),
          this.props.size,
          this.getHeight()
        ),
        [
          [0, this.getHeight()],
          [this.props.size / 2, 0],
          [this.props.size, this.getHeight()]
        ]
      )
    )
    e.preventDefault();
  }

  relativeCoords(event) {
    var bounds = event.target.getBoundingClientRect();
    var x = event.clientX - this.state.bounds.left;
    var y = event.clientY - this.state.bounds.top;
    return { x, y };
  }
  render() {
    let { size, style, knob, isThreeWay, backgroundColor } = this.props;
    return (
      <div style={{
        display: 'inline-block',
        position: 'relative',
        margin: 10,
        background: '#ddd',
        ...style
      }}
        ref={this.slider}

        onMouseDown={this.onMouseDown}
      >
        <div

          style={{
            borderStyle: 'solid',
            borderTopWidth: 0,
            borderLeftWidth: size / 2,
            borderRightWidth: size / 2,
            borderBottomWidth: isThreeWay ? (this.getHeight()) : 0,
            borderLeftColor: 'rgba(255,255,255,0)',
            borderRightColor: 'rgba(0,0,0,0)',
            borderBottomColor: backgroundColor,
            fontSize: 0,
            alignContent: 'bottom',
            transition: 'border-bottom-width 0.4s ease',
          }}
        />
        <div
          style={{
            width: size,
            height: isThreeWay ? 0 : 10,
            transition: 'height 0.4s ease',
            background: backgroundColor
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: this.state.position.x,
            top: isThreeWay ? this.state.position.y : 5,
            transform: 'translate(-50%, -50%)',
          }}
        >
          {knob}
        </div>
      </div>);
  }
}
