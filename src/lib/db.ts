import { db } from "./firebase";
import { ref, push, set, onValue, off, update, remove } from "firebase/database";

export type CategoryType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  limit: number;
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  description: string;
  date: string;
  type: CategoryType;
}

export const dbRef = {
  categories: (uid: string) => ref(db, `users/${uid}/categories`),
  transactions: (uid: string) => ref(db, `users/${uid}/transactions`),
};

export const subscribeToCategories = (uid: string, callback: (data: Category[]) => void) => {
  const reference = dbRef.categories(uid);
  onValue(reference, (snapshot) => {
    const data = snapshot.val();
    const list = data ? Object.entries(data).map(([id, val]: any) => ({ id, ...val })) : [];
    callback(list);
  });
  return () => off(reference);
};

export const subscribeToTransactions = (uid: string, callback: (data: Transaction[]) => void) => {
  const reference = dbRef.transactions(uid);
  onValue(reference, (snapshot) => {
    const data = snapshot.val();
    const list = data ? Object.entries(data).map(([id, val]: any) => ({ id, ...val })) : [];
    callback(list);
  });
  return () => off(reference);
};

export const addCategory = async (uid: string, category: Omit<Category, "id">) => {
  const newRef = push(dbRef.categories(uid));
  await set(newRef, category);
};

export const deleteCategory = async (uid: string, categoryId: string) => {
  await remove(ref(db, `users/${uid}/categories/${categoryId}`));
};

export const addTransaction = async (uid: string, transaction: Omit<Transaction, "id">) => {
  const newRef = push(dbRef.transactions(uid));
  await set(newRef, transaction);
};