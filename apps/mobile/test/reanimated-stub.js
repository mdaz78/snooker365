// Reanimated's own stand-in, which expo-router's test helper loads, still starts the native
// module and fails. This covers what the app uses: views that appear at once.
const { View } = require('react-native');

const builder = new Proxy({}, { get: () => () => builder });

module.exports = {
  __esModule: true,
  default: { View },
  FadeIn: builder,
  FadeInLeft: builder,
  SlideInDown: builder,
  LinearTransition: builder,
  ReduceMotion: { System: 'system', Always: 'always', Never: 'never' },
};
