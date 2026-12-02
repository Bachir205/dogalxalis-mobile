import AsyncStorage from '@react-native-async-storage/async-storage';
import { fireEvent, screen } from 'expo-router/testing-library';
import { StyleSheet } from 'react-native';

import { STORAGE_KEYS } from '@/constants/storageKeys';

import { startApp } from '../setup/app';

const LIGHT = require('../../assets/images/logo-light.png');
const DARK = require('../../assets/images/logo-dark.png');

describe('the logo in the app', () => {
  it('shows the light logo in the drawer, with an accessible name', async () => {
    await startApp();
    const [logo] = screen.getAllByRole('image', { name: 'DogalXalis' });
    expect(logo.props.source).toEqual(LIGHT);
    const style = StyleSheet.flatten(logo.props.style);
    expect(style).toMatchObject({ width: 64, height: 64 });
    expect(style.borderRadius).toBeGreaterThan(0);
  });

  it('switches to the dark logo with the dark theme, and back', async () => {
    await AsyncStorage.setItem(STORAGE_KEYS.themeMode, '"dark"');
    await startApp();
    expect(screen.getAllByRole('image', { name: 'DogalXalis' })[0].props.source).toEqual(DARK);
    await screen.unmount();

    await AsyncStorage.setItem(STORAGE_KEYS.themeMode, '"light"');
    await startApp();
    expect(screen.getAllByRole('image', { name: 'DogalXalis' })[0].props.source).toEqual(LIGHT);
  });

  it('changes live when the theme is changed in Settings', async () => {
    await startApp('/settings');
    expect(screen.getAllByRole('image', { name: 'DogalXalis' })[0].props.source).toEqual(LIGHT);
    await fireEvent.press(screen.getByLabelText('Dark'));
    expect(screen.getAllByRole('image', { name: 'DogalXalis' })[0].props.source).toEqual(DARK);
  });

  it('is shown larger on the About screen', async () => {
    await startApp('/about');
    const sizes = screen
      .getAllByRole('image', { name: 'DogalXalis' })
      .map((image) => StyleSheet.flatten(image.props.style).width);
    expect(sizes).toContain(112);
  });
});
