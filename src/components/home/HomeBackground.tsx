import React, { useState } from 'react';
import { View, ImageBackground, StyleSheet, ImageSourcePropType } from 'react-native';

interface HomeBackgroundProps {
  level?: number;
  children: React.ReactNode;
}

// 배경 이미지 로드 (모듈 최상위에서 require - React Native는 정적으로 해결)
// 이미지가 있으면 자동으로 로드됨, 없으면 에러 발생하므로 try-catch로 처리
// 타입은 `undefined` 까지만 허용되므로 null 대신 undefined 사용
let backgroundImage: ImageSourcePropType | undefined;

try {
  // 레벨에 따라 다른 배경을 사용할 수 있도록 확장 가능하게 작성
  // 현재는 room.png만 사용 (추후 room_level_2.png 등으로 확장 가능)
  // 예: if (level >= 10) backgroundImage = require('../../../assets/backgrounds/room_level_2.png');
  
  // 이미지가 있으면 자동으로 로드됨
  backgroundImage = require('../../../assets/backgrounds/room.png');
} catch (error) {
  // 이미지가 없으면 undefined로 유지 (fallback 배경 사용)
  backgroundImage = undefined;
}

const HomeBackground: React.FC<HomeBackgroundProps> = ({ level = 1, children }) => {
  // 이미지 로드 실패 시(형식 오류, 손상 등) 단색 fallback으로 전환
  const [imageError, setImageError] = useState(false);
  const useImage = !!backgroundImage && !imageError;

  if (useImage && backgroundImage) {
    return (
      <ImageBackground
        source={backgroundImage}
        style={styles.container}
        resizeMode="cover"
        imageStyle={styles.imageStyle}
        onError={() => setImageError(true)}
      >
        {children}
      </ImageBackground>
    );
  }

  // Fallback: 부드러운 단색 배경 (말랑하고 차분한 느낌)
  return (
    <View style={[styles.container, styles.fallbackBackground]}>
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  imageStyle: {
    opacity: 0.95, // 약간 투명하게 하여 부드러운 느낌
  },
  fallbackBackground: {
    backgroundColor: '#F5F1E8', // 말랑하고 차분한 아이보리 톤
  },
});

export default HomeBackground;
