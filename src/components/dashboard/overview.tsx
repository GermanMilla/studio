"use client";

import React, { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Category, Transaction } from "@/lib/db";
import { Wallet, TrendingUp, TrendingDown, PieChart } from "lucide-react";

interface OverviewProps {
  categories: Category[];
  transactions: Transaction[];
}

export function DashboardOverview({ categories, transactions }: OverviewProps) {
  const stats = useMemo(() => {
    const income = transactions
      .filter((t) => t.type === "income")
      .reduce((acc, t) => acc + Number(t.amount), 0);
    const expenses = transactions
      .filter((t) => t.type === "expense")
      .reduce((acc, t) => acc + Number(t.amount), 0);
    const balance = income - expenses;

    const categorySpending = categories
      .filter((c) => c.type === "expense")
      .map((cat) => {
        const spent = transactions
          .filter((t) => t.categoryId === cat.id)
          .reduce((acc, t) => acc + Number(t.amount), 0);
        return { ...cat, spent };
      });

    return { income, expenses, balance, categorySpending };
  }, [categories, transactions]);

  return (
    <div className="grid gap-6 md:grid-cols-3">
      <Card className="border-l-4 border-l-green-500">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Total Income</CardTitle>
          <TrendingUp className="h-4 w-4 text-green-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.income.toLocaleString()}</div>
        </CardContent>
      </Card>
      <Card className="border-l-4 border-l-red-500">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
          <TrendingDown className="h-4 w-4 text-red-500" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.expenses.toLocaleString()}</div>
        </CardContent>
      </Card>
      <Card className="border-l-4 border-l-primary">
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium">Balance</CardTitle>
          <Wallet className="h-4 w-4 text-primary" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">${stats.balance.toLocaleString()}</div>
        </CardContent>
      </Card>

      <div className="md:col-span-3 space-y-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <PieChart className="h-5 w-5" />
          Budget Performance
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stats.categorySpending.map((cat) => (
            <Card key={cat.id}>
              <CardContent className="pt-6">
                <div className="flex justify-between mb-2">
                  <span className="font-medium">{cat.name}</span>
                  <span className="text-sm text-muted-foreground">
                    ${cat.spent} / ${cat.limit}
                  </span>
                </div>
                <Progress 
                  value={Math.min((cat.spent / cat.limit) * 100, 100)} 
                  className={cat.spent > cat.limit ? "bg-red-100 [&>div]:bg-red-500" : ""}
                />
              </CardContent>
            </Card>
          ))}
          {stats.categorySpending.length === 0 && (
            <p className="text-muted-foreground text-sm col-span-full">No expense categories defined.</p>
          )}
        </div>
      </div>
    </div>
  );
}