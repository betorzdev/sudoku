import { useEffect, useRef, useState } from 'react';
import { type HostInstance, Pressable, StyleSheet, View } from 'react-native';

import type { Game } from '../engine/game.ts';
import { type Level, LEVELS } from '../engine/generate.ts';
import { type LevelsLayout, oneTap } from '../screen/levels.ts';
import { strings } from '../strings.ts';
import { leafCorners, theme } from '../theme.ts';
import { focusOn } from './focusOn';
import { GamePicture } from './GamePicture.tsx';
import { HeaderLine } from './HeaderLine.tsx';
import { LevelMark } from './LevelMark.tsx';
import { onBack as onSystemBack } from './onBack';
import { Word } from './Word.tsx';

type Props = {
  layout: LevelsLayout;
  game: Game;
  finished: boolean;
  /** Makes the sudoku, which can take a while, and closes the choice. */
  onChoose: (level: Level) => void;
  onBack: () => void;
};

/** In place of the game while she picks how hard the next one is. */
export function LevelChoice({ layout, game, finished, onChoose, onBack }: Props) {
  const { form, width, header, gap, levels, aboveBack, back } = layout;
  const [starting, setStarting] = useState<Level | null>(null);
  const [taken] = useState(oneTap);
  const question = useRef<HostInstance>(null);

  const goBack = () => {
    if (taken()) onBack();
  };
  // The latest ones, for effects that must not run again when they change.
  const latest = useRef({ goBack, onChoose });
  useEffect(() => {
    latest.current = { goBack, onChoose };
  });

  useEffect(() => focusOn(question), []);

  // Android's back, or the browser's, does the same as the button below, and never closes the app.
  useEffect(() => onSystemBack(() => latest.current.goBack()), []);

  // Making the sudoku holds everything up, so what the tap did is shown first. A browser runs the
  // first frame's callback before painting it: hence the second.
  useEffect(() => {
    if (!starting) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => latest.current.onChoose(starting));
    });
    return () => cancelAnimationFrame(frame);
  }, [starting]);

  return (
    <View style={styles.choice} onAccessibilityEscape={goBack}>
      <HeaderLine form={form} width={width} height={header} olives={finished}>
        <Word
          ref={question}
          accessibilityRole="header"
          accessibilityLiveRegion="polite"
          style={[styles.question, { fontSize: fontSize.question[form] }]}
        >
          {starting ? strings.preparing : strings.askLevel}
        </Word>
      </HeaderLine>
      <View style={{ width, gap }}>
        {LEVELS.map((level, index) => {
          const easy = index === 0;
          return (
            <Pressable
              key={level}
              accessibilityRole="button"
              aria-busy={starting === level}
              onPress={() => {
                if (taken()) setStarting(level);
              }}
              style={({ pressed }) => [
                styles.level,
                easy && styles.easy,
                { height: levels[index], paddingHorizontal: space.levelSide[form] },
                (pressed || starting === level) && (easy ? styles.easyPressed : styles.pressed),
                starting !== null && starting !== level && styles.faded,
              ]}
            >
              <Word
                style={[
                  styles.word,
                  { fontSize: fontSize[easy ? 'easyLevel' : 'level'][form] },
                  easy && styles.easyWord,
                ]}
              >
                {strings.levels[level]}
              </Word>
              <LevelMark
                level={level}
                height={size[easy ? 'easyMark' : 'levelMark'][form]}
                color={easy ? color.onAccent : color.accent}
              />
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={finished ? strings.notNow : strings.keepGameLabel}
        onPress={goBack}
        style={({ pressed }) => [
          styles.back,
          { width, height: back, marginTop: aboveBack },
          pressed && styles.pressed,
          starting !== null && styles.faded,
        ]}
      >
        {!finished && <GamePicture game={game} size={size.picture[form]} />}
        <Word style={styles.backWord}>{finished ? strings.notNow : strings.keepGame}</Word>
      </Pressable>
    </View>
  );
}

const { color, font, fontSize, leaf, size, space } = theme;

const styles = StyleSheet.create({
  choice: { flex: 1, alignItems: 'center' },
  question: { flex: 1, fontFamily: font.bold },
  level: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.levelGap,
    backgroundColor: color.surface,
    borderWidth: size.border,
    borderColor: color.line,
    ...leafCorners(leaf.key),
  },
  easy: { backgroundColor: color.accent, borderWidth: 0, ...leafCorners(leaf.mainButton) },
  pressed: { backgroundColor: color.leaf },
  easyPressed: { backgroundColor: color.boxLine },
  faded: { opacity: theme.fadedOpacity },
  word: { flex: 1 },
  easyWord: { color: color.onAccent, fontFamily: font.bold },
  back: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: space.picture,
    paddingHorizontal: space.mainSide,
    backgroundColor: color.action,
    borderWidth: size.border,
    borderColor: color.line,
    ...leafCorners(leaf.key),
  },
  backWord: { flexShrink: 1, fontSize: fontSize.back },
});
