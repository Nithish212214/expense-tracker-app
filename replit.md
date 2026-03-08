# SpendTrack – Smart Expense Tracker

A polished React Native mobile app built with Expo Router for tracking daily expenses.

## Architecture

- **Frontend**: Expo Router (file-based routing), React Native
- **State Management**: React Context + AsyncStorage (local persistence, no backend required)
- **UI**: Custom components with react-native-reanimated animations, expo-haptics, expo-linear-gradient
- **Navigation**: Tab-based (NativeTabs with liquid glass on iOS 26+, classic Tabs fallback)

## Features

1. **Expense List** – View all expenses grouped by date, with animated cards
2. **Add Expense** – formSheet modal with amount, category picker, note, and date
3. **Edit/Delete Expense** – Tap any expense to edit or delete
4. **Category Filter** – Filter chips for Food, Travel, Shopping, Bills, Others
5. **Search** – Real-time search across category and note fields
6. **Summary Dashboard** – Monthly totals with navigation, daily total, transaction count, daily avg, category breakdown bars, top category insight
7. **Local Storage** – All data persisted via AsyncStorage

## File Structure

```
app/
  _layout.tsx              # Root layout with ExpenseProvider, font loading
  (tabs)/
    _layout.tsx            # Tab layout (NativeTabs / classic Tabs)
    index.tsx              # Expenses list screen
    summary.tsx            # Summary/dashboard screen
  add-expense.tsx          # Add expense formSheet
  edit-expense.tsx         # Edit expense formSheet
context/
  expenses.tsx             # ExpenseContext with AsyncStorage
constants/
  colors.ts                # Theme colors + category metadata
```

## Color Palette

- Background: `#F4F6FA` (light) / `#0D0F1A` (dark)
- Accent: `#00C48C` (emerald green)
- Navy: `#1A1A2E`
- Categories: coral, teal, salmon, purple, gray

## Workflows

- **Start Backend**: `npm run server:dev` (Express on port 5000) – not needed for core features
- **Start Frontend**: `npm run expo:dev` (Expo on port 8081)
