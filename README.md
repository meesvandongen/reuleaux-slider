# tri-slider

[![npm package][npm-badge]][npm]

A React component of a three-way slider. 

## When to use  
If three parts need to be balanced, it can be convenient to use this slider.

## Example
```jsx
import Slider from 'tri-slider';

render(
  <Slider
    isThreeWay
    onChange={e => console.log(e)}
  />, 
  document.querySelector('#root')
);
```

[npm-badge]: https://img.shields.io/npm/v/tri-slider.png?style=flat-square
[npm]: https://www.npmjs.org/package/tri-slider

