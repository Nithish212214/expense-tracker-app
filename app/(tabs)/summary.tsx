import React, { useMemo, useState } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useColorScheme,
  View,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeInDown } from "react-native-reanimated";
import Colors, {
  CATEGORIES,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  Category,
} from "@/constants/colors";
import { useExpenses } from "@/context/expenses";

function formatAmount(amount: number) {
  return "$" + amount.toFixed(2);
}

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function SpendingBar({
  category,
  amount,
  max,
  isDark,
}: {
  category: Category;
  amount: number;
  max: number;
  isDark: boolean;
}) {
  const C = isDark ? Colors.dark : Colors.light;
  const color = CATEGORY_COLORS[category];
  const icon = CATEGORY_ICONS[category];
  const pct = max > 0 ? amount / max : 0;

  return (
    <View style={styles.barRow}>
      <View style={[styles.barIcon, { backgroundColor: color + "20" }]}>
        <Ionicons name={icon as any} size={16} color={color} />
      </View>
      <View style={styles.barContent}>
        <View style={styles.barLabelRow}>
          <Text style={[styles.barLabel, { color: C.text }]}>{category}</Text>
          <Text style={[styles.barAmount, { color: C.text }]}>
            {formatAmount(amount)}
          </Text>
        </View>
        <View style={[styles.barTrack, { backgroundColor: C.inputBackground }]}>
          <Animated.View
            entering={FadeInDown.delay(100).springify()}
            style={[
              styles.barFill,
              {
                backgroundColor: color,
                width: `${Math.round(pct * 100)}%` as any,
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

export default function SummaryScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { expenses } = useExpenses();

  const now = new Date();
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [viewYear, setViewYear] = useState(now.getFullYear());

  const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}`;
  const today = now.toISOString().split("T")[0];

  const monthExpenses = useMemo(
    () => expenses.filter((e) => e.date.startsWith(monthPrefix)),
    [expenses, monthPrefix]
  );

  const todayTotal = useMemo(
    () =>
      expenses.filter((e) => e.date === today).reduce((s, e) => s + e.amount, 0),
    [expenses, today]
  );

  const monthTotal = useMemo(
    () => monthExpenses.reduce((s, e) => s + e.amount, 0),
    [monthExpenses]
  );

  const categoryTotals = useMemo(() => {
    const totals: Record<Category, number> = {
      Food: 0,
      Travel: 0,
      Shopping: 0,
      Bills: 0,
      Others: 0,
    };
    for (const e of monthExpenses) {
      totals[e.category] += e.amount;
    }
    return totals;
  }, [monthExpenses]);

  const maxCategoryAmount = useMemo(
    () => Math.max(...Object.values(categoryTotals)),
    [categoryTotals]
  );

  const topCategory = useMemo(() => {
    const sorted = CATEGORIES.slice().sort(
      (a, b) => categoryTotals[b] - categoryTotals[a]
    );
    return categoryTotals[sorted[0]] > 0 ? sorted[0] : null;
  }, [categoryTotals]);

  const avgPerDay = useMemo(() => {
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    return monthTotal / daysInMonth;
  }, [monthTotal, viewMonth, viewYear]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    const nextIsAfterNow =
      viewYear > now.getFullYear() ||
      (viewYear === now.getFullYear() && viewMonth >= now.getMonth());
    if (!nextIsAfterNow) {
      if (viewMonth === 11) {
        setViewMonth(0);
        setViewYear((y) => y + 1);
      } else {
        setViewMonth((m) => m + 1);
      }
    }
  };

  const isCurrentMonth =
    viewMonth === now.getMonth() && viewYear === now.getFullYear();

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: C.background }]}
      contentContainerStyle={[
        styles.content,
        { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
      ]}
      showsVerticalScrollIndicator={false}
    >
      <View style={{ height: topPadding + 12 }} />

      <View style={styles.headerRow}>
        <Text style={[styles.pageTitle, { color: C.text }]}>Summary</Text>
      </View>

      <LinearGradient
        colors={[C.summaryGradientStart, C.summaryGradientEnd]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroCard}
      >
        <View style={styles.monthNav}>
          <Pressable onPress={prevMonth} style={styles.navBtn}>
            <Ionicons name="chevron-back" size={20} color="rgba(255,255,255,0.8)" />
          </Pressable>
          <Text style={styles.monthLabel}>
            {MONTH_NAMES[viewMonth]} {viewYear}
          </Text>
          <Pressable
            onPress={nextMonth}
            style={[styles.navBtn, isCurrentMonth && styles.navBtnDisabled]}
          >
            <Ionicons
              name="chevron-forward"
              size={20}
              color={isCurrentMonth ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.8)"}
            />
          </Pressable>
        </View>

        <Text style={styles.heroAmount}>{formatAmount(monthTotal)}</Text>
        <Text style={styles.heroLabel}>Total this month</Text>

        <View style={styles.heroStats}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{formatAmount(todayTotal)}</Text>
            <Text style={styles.heroStatLabel}>Today</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{monthExpenses.length}</Text>
            <Text style={styles.heroStatLabel}>Transactions</Text>
          </View>
          <View style={styles.heroStatDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatValue}>{formatAmount(avgPerDay)}</Text>
            <Text style={styles.heroStatLabel}>Daily Avg</Text>
          </View>
        </View>
      </LinearGradient>

      {topCategory && (
        <Animated.View
          entering={FadeInDown.delay(100).springify()}
          style={[styles.insightCard, { backgroundColor: C.card, borderColor: C.cardBorder }]}
        >
          <View
            style={[
              styles.insightIcon,
              { backgroundColor: CATEGORY_COLORS[topCategory] + "20" },
            ]}
          >
            <Ionicons
              name={CATEGORY_ICONS[topCategory] as any}
              size={22}
              color={CATEGORY_COLORS[topCategory]}
            />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.insightTitle, { color: C.text }]}>
              Top category
            </Text>
            <Text style={[styles.insightValue, { color: C.textSecondary }]}>
              {topCategory} — {formatAmount(categoryTotals[topCategory])}
            </Text>
          </View>
        </Animated.View>
      )}

      <Text style={[styles.sectionTitle, { color: C.text }]}>By Category</Text>

      <View style={[styles.categoryCard, { backgroundColor: C.card, borderColor: C.cardBorder }]}>
        {CATEGORIES.map((cat, i) => (
          <View key={cat}>
            <SpendingBar
              category={cat}
              amount={categoryTotals[cat]}
              max={maxCategoryAmount}
              isDark={isDark}
            />
            {i < CATEGORIES.length - 1 && (
              <View style={[styles.sep, { backgroundColor: C.separator }]} />
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20 },
  headerRow: {
    marginBottom: 20,
  },
  pageTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  heroCard: {
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
  },
  monthNav: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  navBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  navBtnDisabled: {
    opacity: 0.5,
  },
  monthLabel: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
    color: "#fff",
  },
  heroAmount: {
    fontSize: 44,
    fontFamily: "Inter_700Bold",
    color: "#fff",
    letterSpacing: -1,
    textAlign: "center",
  },
  heroLabel: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.7)",
    textAlign: "center",
    marginTop: 4,
    marginBottom: 24,
  },
  heroStats: {
    flexDirection: "row",
    backgroundColor: "rgba(255,255,255,0.12)",
    borderRadius: 14,
    padding: 16,
    justifyContent: "space-around",
  },
  heroStat: { alignItems: "center", flex: 1 },
  heroStatValue: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    color: "#fff",
  },
  heroStatLabel: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    color: "rgba(255,255,255,0.65)",
    marginTop: 2,
  },
  heroStatDivider: {
    width: StyleSheet.hairlineWidth,
    backgroundColor: "rgba(255,255,255,0.25)",
  },
  insightCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 14,
  },
  insightIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: "center",
    justifyContent: "center",
  },
  insightTitle: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
    marginBottom: 2,
  },
  insightValue: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  categoryCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 10,
  },
  barIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  barContent: { flex: 1, gap: 6 },
  barLabelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  barLabel: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  barAmount: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  barTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: 3,
    minWidth: 4,
  },
  sep: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 48,
  },
});
