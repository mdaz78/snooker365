// The real WebView needs a native view, so tests get a plain View that keeps its props.
const { createElement } = require('react');
const { View } = require('react-native');

function WebView(props) {
  return createElement(View, props);
}

module.exports = { WebView, default: WebView };
