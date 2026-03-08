import React, { useCallback, useMemo, useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
  Platform,
  RefreshControl,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import Colors, {
  CATEGORIES,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  Category,
} from "@/constants/colors";
import { Expense, useExpenses } from "@/context/expenses";

function formatAmount(amount: number) {
  return "$" + amount.toFixed(2);
}

function formatDate(dateStr: string) {
  const date = new Date(dateStr + "T00:00:00");
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const todayStr = today.toISOString().split("T")[0];
  const yesterdayStr = yesterday.toISOString().split("T")[0];
  if (dateStr === todayStr) return "Today";
  if (dateStr === yesterdayStr) return "Yesterday";
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function groupExpensesByDate(expenses: Expense[]) {
  const groups: { date: string; label: string; items: Expense[] }[] = [];
  const map: Record<string, Expense[]> = {};
  for (const e of expenses) {
    if (!map[e.date]) map[e.date] = [];
    map[e.date].push(e);
  }
  const sortedDates = Object.keys(map).sort((a, b) => b.localeCompare(a));
  for (const date of sortedDates) {
    groups.push({ date, label: formatDate(date), items: map[date] });
  }
  return groups;
}

function CategoryFilterChip({
  category,
  selected,
  onPress,
  isDark,
}: {
  category: Category | "All";
  selected: boolean;
  onPress: () => void;
  isDark: boolean;
}) {
  const C = isDark ? Colors.dark : Colors.light;
  const color = category === "All" ? C.accent : CATEGORY_COLORS[category as Category];

  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? color : C.inputBackground,
          borderColor: selected ? color : "transparent",
        },
      ]}
    >
      {category !== "All" && (
        <Ionicons
          name={CATEGORY_ICONS[category as Category] as any}
          size={13}
          color={selected ? "#fff" : color}
          style={{ marginRight: 4 }}
        />
      )}
      <Text
        style={[
          styles.chipText,
          { color: selected ? "#fff" : isDark ? C.textSecondary : C.text },
        ]}
      >
        {category}
      </Text>
    </Pressable>
  );
}

function AnimatedExpenseCard({
  expense,
  isDark,
  index,
}: {
  expense: Expense;
  isDark: boolean;
  index: number;
}) {
  const C = isDark ? Colors.dark : Colors.light;
  const catColor = CATEGORY_COLORS[expense.category];
  const catIcon = CATEGORY_ICONS[expense.category];
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.97, { damping: 15 });
  };
  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    router.push({ pathname: "/edit-expense", params: { id: expense.id } });
  };

  return (
    <Animated.View
      entering={FadeInDown.delay(index * 40).springify()}
      style={animStyle}
    >
      <Pressable
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={handlePress}
        style={[styles.card, { backgroundColor: C.card, borderColor: C.cardBorder }]}
      >
        <View
          style={[styles.categoryDot, { backgroundColor: catColor + "22" }]}
        >
          <Ionicons name={catIcon as any} size={20} color={catColor} />
        </View>
        <View style={styles.cardContent}>
          <Text style={[styles.cardCategory, { color: C.text }]}>
            {expense.category}
          </Text>
          {expense.note ? (
            <Text
              style={[styles.cardNote, { color: C.textSecondary }]}
              numberOfLines={1}
            >
              {expense.note}
            </Text>
          ) : null}
        </View>
        <Text style={[styles.cardAmount, { color: C.text }]}>
          {formatAmount(expense.amount)}
        </Text>
      </Pressable>
    </Animated.View>
  );
}

type ListItem =
  | { type: "header"; date: string; label: string; total: number }
  | { type: "expense"; expense: Expense; index: number };

export default function ExpensesScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const insets = useSafeAreaInsets();
  const { expenses, isLoading } = useExpenses();

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<Category | "All">("All");
  const [refreshing, setRefreshing] = useState(false);

  const filtered = useMemo(() => {
    let result = expenses;
    if (selectedCategory !== "All") {
      result = result.filter((e) => e.category === selectedCategory);
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter(
        (e) =>
          e.note.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q)
      );
    }
    return result;
  }, [expenses, selectedCategory, search]);

  const grouped = useMemo(() => groupExpensesByDate(filtered), [filtered]);

  const listData = useMemo<ListItem[]>(() => {
    const items: ListItem[] = [];
    let expenseIndex = 0;
    for (const group of grouped) {
      const total = group.items.reduce((s, e) => s + e.amount, 0);
      items.push({ type: "header", date: group.date, label: group.label, total });
      for (const expense of group.items) {
        items.push({ type: "expense", expense, index: expenseIndex++ });
      }
    }
    return items;
  }, [grouped]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 500);
  }, []);

  const todayTotal = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    return expenses.filter((e) => e.date === today).reduce((s, e) => s + e.amount, 0);
  }, [expenses]);

  const topPadding = Platform.OS === "web" ? 67 : insets.top;

  return (
    <View style={[styles.container, { backgroundColor: C.background }]}>
      <View
        style={[
          styles.header,
          {
            backgroundColor: C.headerBackground,
            paddingTop: topPadding + 12,
            borderBottomColor: C.separator,
          },
        ]}
      >
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.headerTitle, { color: C.text }]}>Expenses</Text>
            <Text style={[styles.headerSub, { color: C.textSecondary }]}>
              Today: {formatAmount(todayTotal)}
            </Text>
          </View>
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.push("/add-expense");
            }}
            style={[styles.addButton, { backgroundColor: C.accent }]}
          >
            <Ionicons name="add" size={24} color="#fff" />
          </Pressable>
        </View>

        <View
          style={[styles.searchBar, { backgroundColor: C.inputBackground }]}
        >
          <Ionicons name="search" size={16} color={C.textMuted} />
          <TextInput
            style={[styles.searchInput, { color: C.text }]}
            placeholder="Search expenses..."
            placeholderTextColor={C.textMuted}
            value={search}
            onChangeText={setSearch}
            returnKeyType="search"
          />
          {search.length > 0 && (
            <Pressable onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={16} color={C.textMuted} />
            </Pressable>
          )}
        </View>

        <FlatList
          horizontal
          data={["All", ...CATEGORIES] as (Category | "All")[]}
          keyExtractor={(item) => item}
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
          renderItem={({ item }) => (
            <CategoryFilterChip
              category={item}
              selected={selectedCategory === item}
              onPress={() => {
                Haptics.selectionAsync();
                setSelectedCategory(item);
              }}
              isDark={isDark}
            />
          )}
        />
      </View>

      <FlatList
        data={listData}
        keyExtractor={(item) =>
          item.type === "header" ? `h-${item.date}` : `e-${item.expense.id}`
        }
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: Platform.OS === "web" ? 34 + 84 : 100 },
        ]}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={C.accent}
          />
        }
        scrollEnabled={!!listData.length}
        renderItem={({ item }) => {
          if (item.type === "header") {
            return (
              <View style={styles.dateHeader}>
                <Text style={[styles.dateLabel, { color: C.textSecondary }]}>
                  {item.label}
                </Text>
                <Text style={[styles.dateTotal, { color: C.text }]}>
                  {formatAmount(item.total)}
                </Text>
              </View>
            );
          }
          return (
            <AnimatedExpenseCard
              expense={item.expense}
              isDark={isDark}
              index={item.index}
            />
          );
        }}
        ListEmptyComponent={
          !isLoading ? (
            <View style={styles.emptyState}>
              <Ionicons name="wallet-outline" size={56} color={C.textMuted} />
              <Text style={[styles.emptyTitle, { color: C.text }]}>
                No expenses yet
              </Text>
              <Text style={[styles.emptyDesc, { color: C.textSecondary }]}>
                {search || selectedCategory !== "All"
                  ? "Try adjusting your filters"
                  : "Tap + to add your first expense"}
              </Text>
            </View>
          ) : null
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 28,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.5,
  },
  headerSub: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  addButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
    marginBottom: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  chipRow: {
    paddingRight: 20,
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
  },
  chipText: {
    fontSize: 13,
    fontFamily: "Inter_500Medium",
  },
  listContent: {
    paddingTop: 8,
    paddingHorizontal: 20,
  },
  dateHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingTop: 20,
  },
  dateLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  dateTotal: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  card: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 8,
    borderWidth: StyleSheet.hairlineWidth,
    gap: 12,
  },
  categoryDot: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  cardContent: {
    flex: 1,
    gap: 2,
  },
  cardCategory: {
    fontSize: 15,
    fontFamily: "Inter_600SemiBold",
  },
  cardNote: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
  },
  cardAmount: {
    fontSize: 17,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontFamily: "Inter_600SemiBold",
  },
  emptyDesc: {
    fontSize: 15,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
  },
});
