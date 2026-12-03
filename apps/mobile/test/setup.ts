import { configure } from '@testing-library/react-native';

// The first test compiles the whole app, so on a busy machine screens can take a few seconds to
// appear. Each test may take up to 30 seconds (`testTimeout` in package.json).
configure({ asyncUtilTimeout: 10000 });
