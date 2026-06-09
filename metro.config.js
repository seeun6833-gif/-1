const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Web export에서 zustand 등 패키지가 import.meta가 있는 ESM(.mjs) 대신
// CJS(.js) 엔트리를 쓰도록 react-native 조건을 추가합니다.
config.resolver.unstable_conditionsByPlatform = {
  ...config.resolver.unstable_conditionsByPlatform,
  web: ['browser', 'react-native'],
};

module.exports = config;
