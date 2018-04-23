import React, { Component } from 'react';
import t from 'prop-types';

const cos30 = 0.86602540378;
const heightFromTriangleWidth = size => size * cos30;
const lengthFromTrianglePoint = ({ x, y }) => (x * cos30) + (y * 0.5);

const clamp = (val, min, max) => {
  if (val < min) return min;
  else if (val > max) return max;
  return val;
};

const widthForCurrentHeight = (maxWidth, currentHeight) =>
  clamp(maxWidth * (currentHeight / heightFromTriangleWidth(maxWidth)), 0, maxWidth);


const clampTriangle = ({ x, y }, width) => {
  const horizontalSlice = widthForCurrentHeight(width, y);
  const height = heightFromTriangleWidth(width);
  return {
    x: clamp(x, (width - horizontalSlice) / 2, ((width - horizontalSlice) / 2) + horizontalSlice),
    y: clamp(y, 0, height),
  };
};

export default class TriSlider extends Component {
  static propTypes = {
    knob: t.node,
    size: t.number,
    backgroundColor: t.string,
    style: t.object,
    isThreeWay: t.bool,
    onChange: t.func.isRequired,
    value: t.array,
  }
  static defaultProps = {
    knob: (
      <div style={{
        width: 20,
        height: 20,
        background: '#ccc',
        borderRadius: '50%',
      }}
      />),
    size: 400,
    backgroundColor: '#666',
    style: {},
    isThreeWay: true,
    value: undefined,
  }
  constructor() {
    super();
    this.slider = React.createRef();
  }
  state = {
    ratios: [
      1, 0, 0,
    ],
  }
  onMouseDown = (e) => {
    this.onMouseMove(e);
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
    let ratios;
    if (this.props.isThreeWay) {
      const clampedRelativeCoords = clampTriangle(
        this.relativeCoords(e),
        this.props.size,
      );
      ratios = this.ratiosFromCoords(clampedRelativeCoords);
    } else {
      const currentCoords = this.coordsFromRatios(this.getCurrentRatios());
      const relativeCoords = this.relativeCoords(e); // 0-400
      const horizontalSlice = widthForCurrentHeight(
        this.props.size,
        currentCoords.y,
      ); // 0 - X (<400)
      const clampedRelativeCoordX = clamp(
        relativeCoords.x,
        0,
        this.props.size,
      );
      ratios = this.ratiosFromCoords({
        x: (clampedRelativeCoordX * (horizontalSlice / this.props.size)) + ((this.props.size - horizontalSlice) / 2),
        y: currentCoords.y,
      });
    }
    this.props.onChange(ratios);
    if (!this.isControlled()) {
      this.setState({
        ratios,
      });
    }

    e.preventDefault();
  }

  getCurrentRatios = () => {
    if (this.isControlled()) {
      return this.props.value;
    }
    return this.state.ratios;
  }

  ratiosFromCoords = ({ x, y }) => {
    const height = heightFromTriangleWidth(this.props.size);
    return [
      1 - (lengthFromTrianglePoint({
        x,
        y: -y + height,
      }) / height),
      1 - (lengthFromTrianglePoint({
        x: this.props.size - x,
        y: (y * -1) + height,
      }) / height),
      1 - (y / height),
    ];
  }

  coordsFromRatios = (ratios) => {
    const height = heightFromTriangleWidth(this.props.size);
    if (this.props.isThreeWay) {
      const y = height - ((1 - ratios[2]) * height);
      const x = (((1 - ratios[0]) * height) - (y * 0.5)) / cos30;
      return { x, y };
    }
    const x = (1 - ratios[0]) * this.props.size;
    const y = (1 - ratios[2]) * height;
    return { x, y };
  }

  isControlled = () => this.props.value !== undefined

  relativeCoords(event) {
    const bounds = this.slider.current.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    return { x, y };
  }

  renderableCoords = () => {
    const currentCoords = this.coordsFromRatios(this.getCurrentRatios());
    if (this.props.isThreeWay) {
      return currentCoords;
    }
    const horizontalSlice = widthForCurrentHeight(
      this.props.size,
      currentCoords.y,
    );
    let minCoordX = (this.props.size - horizontalSlice);
    console.log(currentCoords.x)
    console.log(currentCoords.x - minCoordX);
    console.log((this.props.size / horizontalSlice) * (currentCoords.x - minCoordX));
    return {
      // x: (1 - this.getCurrentRatios()[0]) * this.props.size,
      x: (this.props.size / horizontalSlice) * (currentCoords.x - minCoordX),
      y: 5,
    };
  }

  render() {
    const {
      size, style, knob, isThreeWay, backgroundColor,
    } = this.props;
    const calculatedCoords = this.renderableCoords();


    return (
      <div
        style={{
          display: 'inline-block',
          position: 'relative',
          margin: 10,
          background: '#ddd',
          ...style,
        }}
        role="grid"
        tabIndex={0}
        ref={this.slider}

        onMouseDown={this.onMouseDown}
      >
        <div
          style={{
            borderStyle: 'solid',
            borderTopWidth: 0,
            borderLeftWidth: size / 2,
            borderRightWidth: size / 2,
            borderBottomWidth: isThreeWay ? (heightFromTriangleWidth(this.props.size)) : 0,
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
            background: backgroundColor,
          }}
        />

        <div
          style={{
            position: 'absolute',
            left: calculatedCoords.x,
            bottom: calculatedCoords.y,
            transform: 'translate(-50%, 50%)',
          }}
        >
          {knob}
        </div>
      </div>);
  }
}
