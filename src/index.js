import React, { Component } from 'react'
import t from 'prop-types'

function round(number, precision) {
  var shift = function (number, precision, reverseShift) {
    if (reverseShift) {
      precision = -precision;
    }
    var numArray = ("" + number).split("e");
    return +(numArray[0] + "e" + (numArray[1] ? (+numArray[1] + precision) : precision));
  };
  return shift(Math.round(shift(number, precision, false)), precision, true);
}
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

const getLengthFromTrianglePoint = ({ x, y }) => x * 0.86602540378 + y * 0.5

const getTrianglePointFromLengths = (Lengths, maxLength) => {
  const y = maxLength - Lengths[2];
  const x = (Lengths[0] - y * 0.5) / 0.86602540378;
  return { x, y }
}

export default class TriSlider extends Component {
  constructor() {
    super();
    this.slider = React.createRef();
  }
  static propTypes = {
    knob: t.node,
    size: t.number,
    backgroundColor: t.string,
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
    calculatedPoints: {
      x: 0,
      y: 0,
    }
  }
  getHeight = () => {
    return this.props.size * 0.86602540378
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
    let clampedRelativeCoords = clampTriangle(
      this.relativeCoords(e),
      this.props.size,
      this.getHeight()
    )
    this.setState({
      position: this.props.isThreeWay ? clampTriangle(this.relativeCoords(e), this.props.size, this.getHeight()) : {}
    });
    this.setState({
      widthA: getLengthFromTrianglePoint({ x: clampedRelativeCoords.x, y: clampedRelativeCoords.y * -1 + this.getHeight() }),
      widthB: getLengthFromTrianglePoint({ x: this.props.size - clampedRelativeCoords.x, y: clampedRelativeCoords.y * -1 + this.getHeight() }),
      widthC: clampedRelativeCoords.y,
      calculatedPoints: getTrianglePointFromLengths([
        getLengthFromTrianglePoint({ x: clampedRelativeCoords.x, y: clampedRelativeCoords.y * -1 + this.getHeight() }),
        getLengthFromTrianglePoint({ x: this.props.size - clampedRelativeCoords.x, y: clampedRelativeCoords.y * -1 + this.getHeight() }),
        clampedRelativeCoords.y,
      ],
        this.getHeight()
      )
    })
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
        <div style={{
          position: 'absolute',
          backgroundColor: 'black',
          height: 1,
          width: this.state.widthA,
          top: this.getHeight(),
          transform: 'rotate(-30deg)',
          transformOrigin: 'top left'
        }} />
        <div style={{
          position: 'absolute',
          backgroundColor: 'black',
          height: 1,
          width: this.state.widthB,
          top: this.getHeight(),
          right: 0,
          transform: 'rotate(30deg)',
          transformOrigin: 'top right'
        }} />
        <div style={{
          position: 'absolute',
          backgroundColor: 'black',
          height: this.state.widthC,
          width: 1,
          top: 0,
          right: size / 2,
          transformOrigin: 'top center',
        }} />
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
            left: this.state.calculatedPoints.x,
            bottom: isThreeWay ? this.state.calculatedPoints.y : 5,
            transform: 'translate(-50%, 50%)',
          }}
        >
          {knob}
        </div>
      </div>);
  }
}
