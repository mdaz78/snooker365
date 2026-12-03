import { configure } from '@testing-library/react-native';

// The first run compiles the whole app, so screens can take longer than a second to appear.
configure({ asyncUtilTimeout: 5000 });
