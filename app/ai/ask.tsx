import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { AiAnswerCard } from '../../components/ai/AiAnswerCard';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/EmptyState';
import { fontFamily, fontSize, radii, spacing, touchTarget } from '../../constants';
import { useTheme } from '../../hooks/useTheme';
import { askAboutAyah, type AiAssistantResponse } from '../../services/ai/aiAssistantService';

const EXAMPLE_PROMPTS = [
  'What does this Ayah teach about patience?',
  "Summarize this Surah's main themes",
  'Explain the historical context of this Ayah',
  'What lessons can I apply from this today?',
];

export default function AskAiScreen() {
  const { surah: surahParam, ayah: ayahParam } = useLocalSearchParams<{ surah?: string; ayah?: string }>();
  const surahNumber = surahParam ? Number(surahParam) : undefined;
  const ayahNumber = ayahParam ? Number(ayahParam) : undefined;
  const hasContext = Boolean(surahNumber && ayahNumber);

  const { colors } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const [question, setQuestion] = useState('');
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState<AiAssistantResponse | null>(null);

  const handleAsk = async () => {
    const trimmed = question.trim();
    if (!trimmed || loading) return;
    setLoading(true);
    try {
      const result = await askAboutAyah({ question: trimmed, surahNumber, ayahNumber });
      setResponse(result);
    } finally {
      setLoading(false);
    }
  };

  const handlePromptTap = (prompt: string) => {
    setQuestion(prompt);
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            hitSlop={8}
            style={styles.iconButton}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]} numberOfLines={1}>
            Ask about the Quran
          </Text>
          <View style={styles.iconButton} />
        </View>

        <ScrollView
          contentContainerStyle={[styles.scrollContent, { paddingBottom: insets.bottom + spacing.xl }]}
          keyboardShouldPersistTaps="handled"
        >
          {/* Persistent, non-dismissible content-safety notice. */}
          <View
            style={[styles.noticeBanner, { backgroundColor: colors.cardMuted, borderColor: colors.accentGold }]}
            accessibilityRole="text"
            accessibilityLabel="AI-generated answers are not a substitute for qualified Islamic scholarship"
          >
            <Ionicons name="sparkles-outline" size={18} color={colors.accentGold} />
            <Text style={[styles.noticeText, { color: colors.textSecondary }]}>
              AI-generated answers are not a substitute for qualified Islamic scholarship. Always verify important
              matters with a trusted scholar or authentic Tafsir.
            </Text>
          </View>

          {hasContext ? (
            <View style={[styles.contextChip, { backgroundColor: colors.card, borderColor: colors.border }]}>
              <Ionicons name="bookmark-outline" size={14} color={colors.primary} />
              <Text style={[styles.contextChipText, { color: colors.textPrimary }]}>
                About Surah {surahNumber}, Ayah {ayahNumber}
              </Text>
            </View>
          ) : null}

          <View style={styles.inputSection}>
            <TextInput
              value={question}
              onChangeText={setQuestion}
              placeholder="Ask a question about this Ayah or the Quran in general..."
              placeholderTextColor={colors.textTertiary}
              style={[
                styles.input,
                { color: colors.textPrimary, backgroundColor: colors.card, borderColor: colors.border },
              ]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              accessibilityLabel="Your question"
              accessibilityHint="Type a question about this Ayah or the Quran in general"
            />
            <Button
              label="Ask"
              onPress={handleAsk}
              loading={loading}
              disabled={!question.trim()}
              icon={<Ionicons name="send-outline" size={16} color={colors.textOnDark} />}
              style={styles.askButton}
              accessibilityLabel="Ask your question"
            />
          </View>

          <View style={styles.promptsSection}>
            <Text style={[styles.promptsLabel, { color: colors.textSecondary }]}>Try asking</Text>
            <View style={styles.promptsWrap}>
              {EXAMPLE_PROMPTS.map((prompt) => (
                <Pressable
                  key={prompt}
                  onPress={() => handlePromptTap(prompt)}
                  style={({ pressed }) => [
                    styles.promptChip,
                    { backgroundColor: colors.cardMuted, borderColor: colors.border, opacity: pressed ? 0.7 : 1 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`Use example question: ${prompt}`}
                >
                  <Text style={[styles.promptChipText, { color: colors.textPrimary }]}>{prompt}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          {response ? (
            <View style={styles.resultSection}>
              {response.available && response.answer ? (
                <AiAnswerCard answer={response.answer} disclaimer={response.disclaimer} />
              ) : (
                <EmptyState
                  icon="sparkles-outline"
                  title="AI answers aren't enabled yet"
                  message={response.disclaimer}
                />
              )}
            </View>
          ) : null}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  iconButton: {
    width: touchTarget.min,
    height: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fontFamily.headingSemiBold,
    fontSize: fontSize.md,
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.xs,
    gap: spacing.lg,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.xs,
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.sm,
  },
  noticeText: {
    flex: 1,
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
    lineHeight: fontSize.xs * 1.5,
  },
  contextChip: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    alignItems: 'center',
    gap: spacing.xxs,
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  contextChipText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.xs,
  },
  inputSection: {
    gap: spacing.sm,
  },
  input: {
    borderWidth: 1,
    borderRadius: radii.md,
    padding: spacing.sm,
    minHeight: 110,
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
  },
  askButton: {
    alignSelf: 'flex-end',
    minWidth: 120,
  },
  promptsSection: {
    gap: spacing.sm,
  },
  promptsLabel: {
    fontFamily: fontFamily.bodySemiBold,
    fontSize: fontSize.sm,
  },
  promptsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
  promptChip: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    minHeight: touchTarget.min,
    justifyContent: 'center',
  },
  promptChipText: {
    fontFamily: fontFamily.bodyMedium,
    fontSize: fontSize.sm,
  },
  resultSection: {
    marginTop: spacing.xs,
  },
});
