import { Platform } from 'react-native';

/**
 * In-app reconstitution calculator.
 * Apple App Review Guideline 1.4.2: "Drug dosage calculators must come from the drug manufacturer, hospital,
 * university, health insurance company, pharmacy or other approved entity, or receive approval by the FDA..."
 * Default: OFF on iOS, ON on Android and web. Override with EXPO_PUBLIC_CALCULATOR=1 or 0.
 * The free web calculator on the landing page is unaffected.
 */
const flag = process.env.EXPO_PUBLIC_CALCULATOR;
// Web previews only: ?ios=1 renders the iOS variant (used for App Store screenshots).
const webIos = Platform.OS === 'web' && typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('ios') === '1';
export const SHOW_CALCULATOR = flag === '1' ? true : flag === '0' ? false : Platform.OS !== 'ios' && !webIos;
