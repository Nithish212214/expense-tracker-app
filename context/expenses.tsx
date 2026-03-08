import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Category } from "@/constants/colors";

export interface Expense {
  id: string;
  amount: number;
  category: Category;
  note: string;
  date: string;
  createdAt: number;
}

interface ExpenseContextValue {
  expenses: Expense[];
  isLoading: boolean;
  addExpense: (expense: Omit<Expense, "id" | "createdAt">) => Promise<void>;
  updateExpense: (id: string, expense: Omit<Expense, "id" | "createdAt">) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  getTodayTotal: () => number;
  getMonthTotal: (year: number, month: number) => number;
  getExpensesByDateRange: (start: string, end: string) => Expense[];
}

const STORAGE_KEY = "spendtrack_expenses";

const ExpenseContext = createContext<ExpenseContextValue | null>(null);

export function ExpenseProvider({ children }: { children: React.ReactNode }) {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setExpenses(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to load expenses:", e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveExpenses = async (updated: Expense[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (e) {
      console.error("Failed to save expenses:", e);
    }
  };

  const addExpense = useCallback(
    async (expense: Omit<Expense, "id" | "createdAt">) => {
      const newExpense: Expense = {
        ...expense,
        id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        createdAt: Date.now(),
      };
      const updated = [newExpense, ...expenses];
      setExpenses(updated);
      await saveExpenses(updated);
    },
    [expenses]
  );

  const updateExpense = useCallback(
    async (id: string, expense: Omit<Expense, "id" | "createdAt">) => {
      const updated = expenses.map((e) =>
        e.id === id ? { ...e, ...expense } : e
      );
      setExpenses(updated);
      await saveExpenses(updated);
    },
    [expenses]
  );

  const deleteExpense = useCallback(
    async (id: string) => {
      const updated = expenses.filter((e) => e.id !== id);
      setExpenses(updated);
      await saveExpenses(updated);
    },
    [expenses]
  );

  const getTodayTotal = useCallback(() => {
    const today = new Date().toISOString().split("T")[0];
    return expenses
      .filter((e) => e.date === today)
      .reduce((sum, e) => sum + e.amount, 0);
  }, [expenses]);

  const getMonthTotal = useCallback(
    (year: number, month: number) => {
      const prefix = `${year}-${String(month + 1).padStart(2, "0")}`;
      return expenses
        .filter((e) => e.date.startsWith(prefix))
        .reduce((sum, e) => sum + e.amount, 0);
    },
    [expenses]
  );

  const getExpensesByDateRange = useCallback(
    (start: string, end: string) => {
      return expenses.filter((e) => e.date >= start && e.date <= end);
    },
    [expenses]
  );

  const value = useMemo(
    () => ({
      expenses,
      isLoading,
      addExpense,
      updateExpense,
      deleteExpense,
      getTodayTotal,
      getMonthTotal,
      getExpensesByDateRange,
    }),
    [
      expenses,
      isLoading,
      addExpense,
      updateExpense,
      deleteExpense,
      getTodayTotal,
      getMonthTotal,
      getExpensesByDateRange,
    ]
  );

  return (
    <ExpenseContext.Provider value={value}>{children}</ExpenseContext.Provider>
  );
}

export function useExpenses() {
  const context = useContext(ExpenseContext);
  if (!context) {
    throw new Error("useExpenses must be used within an ExpenseProvider");
  }
  return context;
}
