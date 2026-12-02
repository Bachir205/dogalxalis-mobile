import { StyleSheet } from 'react-native';
import { screen } from 'expo-router/testing-library';

import { startApp } from '../setup/app';

// A phone with a tall status bar / camera cutout: 44 dp at the top, 24 dp gesture bar at the bottom.
jest.mock('react-native-safe-area-context', () => ({
  ...jest.requireActual('react-native-safe-area-context'),
  useSafeAreaInsets: () => ({ top: 44, bottom: 24, left: 0, right: 0 }),
}));

describe('the drawer respects the safe area', () => {
  it('starts below the status bar, so the clock never overlaps the logo', async () => {
    await startApp();
    const scroll = screen.getByTestId('drawer-scroll');
    const padding = StyleSheet.flatten(scroll.props.contentContainerStyle);
    expect(padding.paddingTop).toBeGreaterThanOrEqual(44);
    expect(padding.paddingBottom).toBeGreaterThanOrEqual(24);
  });
});
