import { Image } from 'react-native';

import { useI18n } from '@/hooks/useI18n';
import { useTheme } from '@/hooks/useTheme';

// The two versions of the logo: one for light mode, one for dark mode.
const LOGO_LIGHT = require('../../../assets/images/logo-light.png');
const LOGO_DARK = require('../../../assets/images/logo-dark.png');

interface AppLogoProps {
  /** Width and height in dp. */
  size?: number;
}

/** The DogalXalis logo, in the version that matches the current theme, as a rounded tile. */
export function AppLogo({ size = 64 }: AppLogoProps) {
  const { scheme, colors } = useTheme();
  const { t } = useI18n();
  return (
    <Image
      source={scheme === 'dark' ? LOGO_DARK : LOGO_LIGHT}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t('app.name')}
      resizeMode="cover"
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.22,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    />
  );
}
