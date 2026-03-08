import React, { useState } from "react";
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useColorScheme,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import Colors, {
  CATEGORIES,
  CATEGORY_COLORS,
  CATEGORY_ICONS,
  Category,
} from "@/constants/colors";
import { useExpenses } from "@/context/expenses";

function getTodayStr() {
  return new Date().toISOString().split("T")[0];
}

function formatDateForDisplay(dateStr: string): string {
  if (!dateStr) return "";
  const [year, month, day] = dateStr.split("-");
  return `${month}/${day}/${year}`;
}

export default function AddExpenseScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const C = isDark ? Colors.dark : Colors.light;
  const { addExpense } = useExpenses();

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<Category>("Food");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(getTodayStr());
  const [dateInput, setDateInput] = useState(formatDateForDisplay(getTodayStr()));
  const [saving, setSaving] = useState(false);
  const [amountError, setAmountError] = useState("");

  const handleAmountChange = (text: string) => {
    const cleaned = text.replace(/[^0-9.]/g, "");
    const parts = cleaned.split(".");
    const formatted = parts.length > 2 ? parts[0] + "." + parts.slice(1).join("") : cleaned;
    setAmount(formatted);
    if (amountError) setAmountError("");
  };

  const handleDateChange = (text: string) => {
    let cleaned = text.replace(/[^0-9/]/g, "");
    if (cleaned.length === 2 && !cleaned.includes("/")) cleaned += "/";
    if (cleaned.length === 5 && cleaned.split("/").length === 2) cleaned += "/";
    setDateInput(cleaned);

    const parts = cleaned.split("/");
    if (parts.length === 3 && parts[2].length === 4) {
      const iso = `${parts[2]}-${parts[0].padStart(2, "0")}-${parts[1].padStart(2, "0")}`;
      const d = new Date(iso + "T00:00:00");
      if (!isNaN(d.getTime())) {
        setDate(iso);
      }
    }
  };

  const handleSave = async () => {
    const parsed = parseFloat(amount);
    if (!amount || isNaN(parsed) || parsed <= 0) {
      setAmountError("Please enter a valid amount");
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }
    setSaving(true);
    await addExpense({ amount: parsed, category, note: note.trim(), date });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      keyboardVerticalOffset={0}
    >
      <View style={[styles.container, { backgroundColor: C.card }]}>
        <View style={[styles.header, { borderBottomColor: C.separator }]}>
          <Text style={[styles.title, { color: C.text }]}>Add Expense</Text>
          <Pressable onPress={() => router.back()}>
            <Ionicons name="close" size={24} color={C.textSecondary} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.amountSection}>
            <Text style={[styles.amountPrefix, { color: C.textMuted }]}>$</Text>
            <TextInput
              style={[styles.amountInput, { color: C.text }]}
              value={amount}
              onChangeText={handleAmountChange}
              placeholder="0.00"
              placeholderTextColor={C.textMuted}
              keyboardType="decimal-pad"
              autoFocus
              selectTextOnFocus
            />
          </View>
          {amountError ? (
            <Text style={styles.errorText}>{amountError}</Text>
          ) : null}

          <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>
            Category
          </Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map((cat) => {
              const isSelected = category === cat;
              const color = CATEGORY_COLORS[cat];
              return (
                <Pressable
                  key={cat}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setCategory(cat);
                  }}
                  style={[
                    styles.catBtn,
                    {
                      backgroundColor: isSelected ? color : C.inputBackground,
                      borderColor: isSelected ? color : "transparent",
                    },
                  ]}
                >
                  <Ionicons
                    name={CATEGORY_ICONS[cat] as any}
                    size={18}
                    color={isSelected ? "#fff" : color}
                  />
                  <Text
                    style={[
                      styles.catBtnText,
                      { color: isSelected ? "#fff" : C.text },
                    ]}
                  >
                    {cat}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>
            Note
          </Text>
          <TextInput
            style={[
              styles.textInput,
              { backgroundColor: C.inputBackground, color: C.text },
            ]}
            value={note}
            onChangeText={setNote}
            placeholder="Add a note (optional)"
            placeholderTextColor={C.textMuted}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
            maxLength={100}
          />

          <Text style={[styles.sectionLabel, { color: C.textSecondary }]}>
            Date
          </Text>
          <TextInput
            style={[
              styles.textInput,
              { backgroundColor: C.inputBackground, color: C.text },
            ]}
            value={dateInput}
            onChangeText={handleDateChange}
            placeholder="MM/DD/YYYY"
            placeholderTextColor={C.textMuted}
            keyboardType="numbers-and-punctuation"
            maxLength={10}
            returnKeyType="done"
            onSubmitEditing={Keyboard.dismiss}
          />
        </ScrollView>

        <View style={[styles.footer, { borderTopColor: C.separator }]}>
          <Pressable
            onPress={handleSave}
            disabled={saving}
            style={({ pressed }) => [
              styles.saveButton,
              {
                backgroundColor: C.accent,
                opacity: pressed || saving ? 0.85 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              },
            ]}
          >
            <Text style={styles.saveButtonText}>
              {saving ? "Saving..." : "Save Expense"}
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 8,
    gap: 0,
  },
  amountSection: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    gap: 4,
  },
  amountPrefix: {
    fontSize: 36,
    fontFamily: "Inter_400Regular",
    marginBottom: 4,
  },
  amountInput: {
    fontSize: 56,
    fontFamily: "Inter_700Bold",
    letterSpacing: -2,
    minWidth: 100,
    textAlign: "center",
  },
  errorText: {
    color: "#FF4757",
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    marginBottom: 12,
    marginTop: -8,
  },
  sectionLabel: {
    fontSize: 12,
    fontFamily: "Inter_600SemiBold",
    textTransform: "uppercase",
    letterSpacing: 0.8,
    marginBottom: 10,
    marginTop: 20,
  },
  categoryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  catBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  catBtnText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
  },
  textInput: {
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
    fontSize: 15,
    fontFamily: "Inter_400Regular",
  },
  footer: {
    padding: 20,
    paddingBottom: Platform.OS === "ios" ? 8 : 20,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  saveButton: {
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
});
