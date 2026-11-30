import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTranslation } from 'react-i18next';
import { COLORS, SPACING, BORDER_RADIUS, FONT_SIZES, FONT_WEIGHTS } from '../../constants';

type EmojiCategoryId = 'faces' | 'gestures' | 'hearts' | 'nature' | 'food' | 'shop' | 'symbols';

const EMOJI_CATEGORIES: { id: EmojiCategoryId; icon: React.ComponentProps<typeof Ionicons>['name']; emojis: string[] }[] = [
  {
    id: 'faces',
    icon: 'happy-outline',
    emojis: [
      '😀', '😃', '😄', '😁', '😆', '😅', '🤣', '😂', '🙂', '🙃', '😉', '😊', '😇', '🥰', '😍', '🤩',
      '😘', '😗', '😚', '😙', '🥲', '😋', '😛', '😜', '🤪', '😝', '🤑', '🤗', '🤭', '🤫', '🤔', '🤐',
      '🤨', '😐', '😑', '😶', '😏', '😒', '🙄', '😬', '😮‍💨', '🤥', '😌', '😔', '😪', '🤤', '😴', '😷',
      '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '🥴', '😵', '🤯', '🤠', '🥳', '🥸', '😎', '🤓', '🧐',
      '😕', '😟', '🙁', '☹️', '😮', '😯', '😲', '😳', '🥺', '😦', '😧', '😨', '😰', '😥', '😢', '😭',
      '😱', '😖', '😣', '😞', '😓', '😩', '😫', '🥱', '😤', '😡', '😠', '🤬', '😈', '👿', '💀', '☠️',
    ],
  },
  {
    id: 'gestures',
    icon: 'hand-left-outline',
    emojis: [
      '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆',
      '🖕', '👇', '☝️', '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '💪',
      '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🫀', '🫁', '🦷', '🦴', '👀', '👁️', '👅', '👄',
      '👶', '🧒', '👦', '👧', '🧑', '👨', '👩', '🧓', '👴', '👵', '🧔', '👮', '🕵️', '💂', '👷', '🤴',
      '👸', '🤵', '👰', '🤰', '🤱', '👼', '🎅', '🤶', '🦸', '🦹', '🧙', '🧚', '🧛', '🧜', '🧝', '🧞',
    ],
  },
  {
    id: 'hearts',
    icon: 'heart-outline',
    emojis: [
      '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '💕', '💞', '💓', '💗',
      '💖', '💘', '💝', '💟', '♥️', '💋', '💌', '💐', '🌹', '🥀', '🌷', '🌸', '💮', '🏵️', '🌺', '🌻',
      '🌼', '🌞', '🌝', '🌛', '🌜', '🌙', '⭐', '🌟', '✨', '⚡', '☄️', '💫', '🌈', '☀️', '🌤️', '⛅',
      '🌥️', '☁️', '🌦️', '🌧️', '⛈️', '🌩️', '🌨️', '❄️', '☃️', '⛄', '🌬️', '💨', '🌪️', '🌫️', '🌊', '💧',
    ],
  },
  {
    id: 'nature',
    icon: 'leaf-outline',
    emojis: [
      '🌿', '🍀', '🌱', '🌾', '🌵', '🌴', '🌳', '🌲', '🪴', '🍃', '🍂', '🍁', '🪹', '🪺', '🐦', '🐧',
      '🐤', '🐣', '🐥', '🦆', '🦅', '🦉', '🦇', '🐺', '🐗', '🐴', '🦄', '🐝', '🪱', '🐛', '🦋', '🐌',
      '🐞', '🐜', '🪰', '🪲', '🪳', '🦟', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎', '🦖', '🦕', '🐙', '🦑',
      '🦐', '🦞', '🦀', '🐡', '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅', '🐆', '🦓', '🦍', '🦧',
      '🐘', '🦛', '🦏', '🐪', '🐫', '🦒', '🦘', '🐃', '🐂', '🐄', '🐎', '🐖', '🐏', '🐑', '🦙', '🐐',
    ],
  },
  {
    id: 'food',
    icon: 'restaurant-outline',
    emojis: [
      '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🫐', '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝',
      '🍅', '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🫑', '🌽', '🥕', '🫒', '🧄', '🧅', '🥔', '🍠', '🥐',
      '🥯', '🍞', '🥖', '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓', '🥩', '🍗', '🍖', '🌭', '🍔',
      '🍟', '🍕', '🫓', '🥪', '🥙', '🧆', '🌮', '🌯', '🫔', '🥗', '🥘', '🫕', '🍝', '🍜', '🍲', '🍛',
      '🍣', '🍱', '🥟', '🦪', '🍤', '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡', '🍧', '🍨', '🍦',
    ],
  },
  {
    id: 'shop',
    icon: 'cart-outline',
    emojis: [
      '🛒', '🛍️', '🏪', '🏬', '🏭', '🏢', '🏠', '🏡', '🏘️', '🏚️', '🏗️', '🏛️', '🏦', '🏥', '🏨', '🏩',
      '🎪', '🎡', '🎢', '🎠', '⛲', '🎑', '🗼', '🗽', '⛪', '🕌', '🛕', '🕍', '⛩️', '🕋', '⛺', '🏕️',
      '📦', '📫', '📪', '📬', '📭', '📮', '🗳️', '✉️', '📩', '📨', '📧', '💼', '📁', '📂', '🗂️', '📅',
      '📆', '🗓️', '📇', '📈', '📉', '📊', '📋', '📌', '📍', '📎', '🖇️', '📏', '📐', '✂️', '🗃️', '🗄️',
      '🚚', '🚛', '🚜', '🏎️', '🚗', '🚕', '🚙', '🚌', '🚎', '🏍️', '🛵', '🚲', '🛴', '✈️', '🛫', '🛬',
    ],
  },
  {
    id: 'symbols',
    icon: 'alert-circle-outline',
    emojis: [
      '✅', '❌', '⭕', '❗', '❕', '❓', '❔', '‼️', '⁉️', '💯', '🔴', '🟠', '🟡', '🟢', '🔵', '🟣',
      '⚫', '⚪', '🟤', '🔶', '🔷', '🔸', '🔹', '🔺', '🔻', '💠', '🔘', '🔳', '🔲', '▪️', '▫️', '◾',
      '◽', '◼️', '◻️', '🟥', '🟧', '🟨', '🟩', '🟦', '🟪', '⬛', '⬜', '🟫', '🔔', '🔕', '📢', '📣',
      '🔈', '🔉', '🔊', '🔇', '💬', '💭', '🗯️', '♠️', '♣️', '♥️', '♦️', '🃏', '🎴', '🀄', '🎲', '🎯',
      '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🎗️', '🎟️', '🎫', '🎉', '🎊', '🎈', '🎁', '🎀', '🎂', '🍰',
      '🔥', '💥', '💢', '💤', '💦', '💨', '🕳️', '💣', '🏁', '🚩', '🎌', '🏴', '🏳️', '🇦🇪', '🇺🇸', '🇬🇧',
      '🇸🇦', '🇶🇦', '🇰🇼', '🇴🇲', '🇧🇭', '🇮🇳', '🇵🇰', '🇫🇷', '🇩🇪', '🇨🇳', '🇯🇵', '🇰🇷', '🇹🇷', '🌍', '🌎', '🌏',
    ],
  },
];

type EmojiInsertBarProps = {
  onPick: (emoji: string) => void;
  expanded?: boolean;
  onExpandedChange?: (open: boolean) => void;
  compact?: boolean;
};

export const EmojiInsertBar: React.FC<EmojiInsertBarProps> = ({
  onPick,
  expanded: expandedProp,
  onExpandedChange,
  compact = false,
}) => {
  const { t } = useTranslation();
  const [expandedInternal, setExpandedInternal] = useState(false);
  const [categoryId, setCategoryId] = useState<EmojiCategoryId>('faces');
  const expanded = expandedProp ?? expandedInternal;

  const setExpanded = (open: boolean) => {
    if (onExpandedChange) onExpandedChange(open);
    else setExpandedInternal(open);
  };

  const activeEmojis = useMemo(() => {
    return EMOJI_CATEGORIES.find((c) => c.id === categoryId)?.emojis ?? EMOJI_CATEGORIES[0].emojis;
  }, [categoryId]);

  const categoryLabel = (id: EmojiCategoryId) =>
    t(`admin.sendNotification.emojiCategories.${id}`, { defaultValue: id });

  return (
    <View style={styles.wrap}>
      {!compact ? (
        <TouchableOpacity
          style={[styles.toggleBtn, expanded && styles.toggleBtnActive]}
          onPress={() => setExpanded(!expanded)}
          activeOpacity={0.85}
          accessibilityRole="button"
          accessibilityLabel={t('admin.sendNotification.emoji')}
        >
          <Ionicons
            name="happy-outline"
            size={20}
            color={expanded ? COLORS.primary : COLORS.textSecondary}
          />
          <Text style={[styles.toggleText, expanded && styles.toggleTextActive]}>
            {t('admin.sendNotification.emoji')}
          </Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={16}
            color={COLORS.textSecondary}
          />
        </TouchableOpacity>
      ) : null}

      {expanded ? (
        <View style={styles.panel}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.categoryScroll}
            contentContainerStyle={styles.categoryRow}
            keyboardShouldPersistTaps="always"
          >
            {EMOJI_CATEGORIES.map((cat) => {
              const active = cat.id === categoryId;
              return (
                <TouchableOpacity
                  key={cat.id}
                  style={[styles.categoryChip, active && styles.categoryChipActive]}
                  onPress={() => setCategoryId(cat.id)}
                  accessibilityLabel={categoryLabel(cat.id)}
                  activeOpacity={0.85}
                >
                  <Ionicons
                    name={cat.icon}
                    size={18}
                    color={active ? COLORS.primary : COLORS.textSecondary}
                  />
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          <ScrollView
            keyboardShouldPersistTaps="always"
            nestedScrollEnabled
            showsVerticalScrollIndicator
            style={styles.emojiScroll}
            contentContainerStyle={styles.emojiGrid}
          >
            {activeEmojis.map((emoji, index) => (
              <TouchableOpacity
                key={`${categoryId}-${emoji}-${index}`}
                style={styles.emojiBtn}
                onPress={() => onPick(emoji)}
                activeOpacity={0.7}
                accessibilityLabel={emoji}
              >
                <Text style={styles.emojiChar}>{emoji}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  wrap: {
    marginBottom: SPACING.sm,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: BORDER_RADIUS.round,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: COLORS.background,
  },
  toggleBtnActive: {
    borderColor: COLORS.primary + '55',
    backgroundColor: COLORS.primary + '10',
  },
  toggleText: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
    fontWeight: FONT_WEIGHTS.medium,
  },
  toggleTextActive: {
    color: COLORS.primary,
  },
  panel: {
    marginTop: SPACING.sm,
    height: 240,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: BORDER_RADIUS.md,
    backgroundColor: COLORS.surface,
    overflow: 'hidden',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
      },
      android: { elevation: 2 },
    }),
  },
  categoryScroll: {
    flexGrow: 0,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: COLORS.border,
  },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.sm,
    paddingVertical: SPACING.xs,
    gap: SPACING.xs,
  },
  categoryChip: {
    width: 40,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  categoryChipActive: {
    borderColor: COLORS.primary,
    backgroundColor: COLORS.primary + '12',
  },
  emojiScroll: {
    flex: 1,
  },
  emojiGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: SPACING.sm,
    gap: 2,
    justifyContent: 'flex-start',
    minWidth: '100%',
  },
  emojiBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.sm,
  },
  emojiChar: {
    fontSize: 24,
    lineHeight: Platform.OS === 'android' ? 28 : 26,
  },
});