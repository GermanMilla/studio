import { Firestore, collection, doc, serverTimestamp, query, where, orderBy } from 'firebase/firestore';
import { 
  addDocumentNonBlocking, 
  updateDocumentNonBlocking, 
  deleteDocumentNonBlocking 
} from '@/firebase/non-blocking-updates';

export type CategoryType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: CategoryType;
  limit: number;
  userId: string;
}

export interface Transaction {
  id: string;
  amount: number;
  categoryId: string;
  description: string;
  transactionDate: string;
  type: CategoryType;
  userId: string;
}

export const addCategory = (firestore: Firestore, uid: string, category: Omit<Category, "id" | "userId">) => {
  const colRef = collection(firestore, 'users', uid, 'budgetCategories');
  const id = doc(colRef).id;
  addDocumentNonBlocking(colRef, {
    ...category,
    id,
    userId: uid,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
};

export const deleteCategory = (firestore: Firestore, uid: string, categoryId: string) => {
  const docRef = doc(firestore, 'users', uid, 'budgetCategories', categoryId);
  deleteDocumentNonBlocking(docRef);
};

export const addTransaction = (firestore: Firestore, uid: string, transaction: Omit<Transaction, "id" | "userId">) => {
  const colRef = collection(firestore, 'users', uid, 'transactions');
  const id = doc(colRef).id;
  addDocumentNonBlocking(colRef, {
    ...transaction,
    id,
    userId: uid,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
};
