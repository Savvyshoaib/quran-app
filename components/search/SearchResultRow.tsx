import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';

interface SearchResultRowProps {
  title: string;
  snippet: string;
  query: string;
  onPress: () => void;
  accessibilityLabel?: string;
}

interface TextSegment {
  text: string;
  match: boolean;
}

/** Splits `text` into segments, flagging the parts that case-insensitively match `query`. */
function splitByQuery(text: string, query: string): TextSegment[] {
  const trimmed = query.trim();
  if (!trimmed) return [{ text, match: false }];

  const lowerText = text.toLowerCase();
  const lowerQuery = trimmed.toLowerCase();
  const firstIndex = lowerText.indexOf(lowerQuery);
  if (firstIndex === -1) return [{ text, match: false }];

  const segments: TextSegment[] = [];
  let cursor = 0;
  let matchIndex = firstIndex;

  while (matchIndex !== -1) {
    if (matchIndex > cursor) {
      segments.push({ text: text.slice(cursor, matchIndex), match: false });
    }
    segments.push({ text: text.slice(matchIndex, matchIndex + lowerQuery.length), match: true });
    cursor = matchIndex + lowerQuery.length;
    matchIndex = lowerText.indexOf(lowerQuery, cursor);
  }

  if (cursor < text.length) {
    segments.push({ text: text.slice(cursor), match: false });
  }

  return segments;
}

/** A search-result row for an Ayah match: icon, title (Surah · Ayah), and a highlighted snippet. */
export function SearchResultRow({ title, snippet, query, onPress, accessibilityLabel }: SearchResultRowProps) {
  const { colors } = useTheme();
  const segments = splitByQuery(snippet, query);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? `${title}. ${snippet}`}
      style={({ pressed }) => [styles.row, { opacity: pressed ? 0.7 : 1 }]}
    >
      <View style={[styles.iconWrap, { backgroundColor: colors.cardMuted }]}>
        <Ionicons name="book-outline" size={18} color={colors.primary} />
      </View>
      <View style={styles.textWrap}>
        <Text style={[styles.title, { color: colors.textPrimary }]}>{title}</Text>
        <Text style={[styles.snippet, { color: colors.textSecondary }]} numberOfLines={2}>
          {segments.map((segment, index) =>
            segment.match ? (
              <Text key={index} style={[styles.match, { color: colors.primary }]}>
                {segment.text}
              </Text>
            ) : (
              <Text key={index}>{segment.text}</Text>
            )
          )}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    minHeight: touchTarget.min,
  },
  iconWrap: {
    width: 36,
    height: 36,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textWrap: {
    flex: 1,
  },
  title: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.base,
  },
  snippet: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    marginTop: 2,
  },
  match: {
    fontFamily: fontFamily.bodySemiBold,
  },
});
