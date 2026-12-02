import Constants from 'expo-constants';
import { usePathname, useRouter } from 'expo-router';
import {
  DrawerContentScrollView,
  DrawerItem,
  type DrawerContentComponentProps,
} from 'expo-router/drawer';
import { Info, LayoutDashboard, Tags } from 'lucide-react-native';
import { View } from 'react-native';

import { AppLogo, AppText } from '@/components/ui';
import { useI18n } from '@/hooks/useI18n';
import { useTheme } from '@/hooks/useTheme';

type DrawerHref = '/' | '/categories' | '/about';

/**
 * Custom drawer menu. "Dashboard" points at the Home tab ('/'), so there is no duplicate
 * screen: the drawer is just another way to reach an existing destination.
 */
export function AppDrawerContent(props: DrawerContentComponentProps) {
  const { colors, spacing } = useTheme();
  const { t } = useI18n();
  const router = useRouter();
  const pathname = usePathname();

  const go = (href: DrawerHref) => {
    router.navigate(href);
    props.navigation.closeDrawer();
  };

  const items = [
    { href: '/', label: t('nav.dashboard'), Icon: LayoutDashboard },
    { href: '/categories', label: t('nav.categories'), Icon: Tags },
    { href: '/about', label: t('nav.about'), Icon: Info },
  ] as const;

  return (
    // No contentContainerStyle here on purpose: the drawer adds the status-bar and gesture-bar heights itself,
    // and a custom paddingTop would replace them (the logo ended up under the clock).
    <DrawerContentScrollView {...props} testID="drawer-scroll">
      <View
        style={{
          paddingHorizontal: spacing.lg,
          paddingTop: spacing.md,
          paddingBottom: spacing.lg,
          gap: spacing.sm,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
          marginBottom: spacing.md,
        }}>
        <AppLogo size={64} />
        <AppText variant="title">{t('app.name')}</AppText>
        <AppText tone="muted">{t('drawer.tagline')}</AppText>
      </View>

      {items.map(({ href, label, Icon }) => (
        <DrawerItem
          key={href}
          label={label}
          focused={pathname === href}
          onPress={() => go(href)}
          icon={({ color, size }) => <Icon color={color} size={size} />}
          activeTintColor={colors.primary}
          inactiveTintColor={colors.text}
          activeBackgroundColor={colors.surfaceMuted}
        />
      ))}

      <View style={{ padding: spacing.lg }}>
        <AppText variant="caption" tone="muted">
          {t('drawer.version', { version: Constants.expoConfig?.version ?? '1.0.0' })}
        </AppText>
      </View>
    </DrawerContentScrollView>
  );
}
