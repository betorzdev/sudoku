import type { Ref } from 'react';
import type { HostInstance, TextProps } from 'react-native';

/** The ref for a word that shrinks to fit. Android and iOS do it alone, with adjustsFontSizeToFit. */
export const useFit = (ref: Ref<HostInstance> | undefined, _style: TextProps['style']) => ref;
