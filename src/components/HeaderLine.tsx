import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Layout } from '../screen/layout.ts';
import { theme } from '../theme.ts';
import { Sprig } from './Sprig.tsx';

type Props = {
  form: Layout['form'];
  width: number;
  height: number;
  olives: boolean;
  children: ReactNode;
};

/** The line at the top of a screen: the sprig, and what goes beside it. */
export function HeaderLine({ form, width, height, olives, children }: Props) {
  return (
    <View style={[styles.header, { width, height }]}>
      <View style={styles.sprig}>
        <Sprig size={form} olives={olives} />
      </View>
      {children}
    </View>
  );
}

const { space } = theme;

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: space.headerGap },
  sprig: { marginTop: -space.sprigRise, marginRight: space.sprigGap - space.headerGap },
});
