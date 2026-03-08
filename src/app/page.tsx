"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { DashboardOverview } from "@/components/dashboard/overview";
import { TransactionForm } from "@/components/dashboard/transaction-form";
import { CategoryManager } from "@/components/dashboard/category-manager";
import { AiChat } from "@/components/dashboard/ai-chat";
import { subscribeToCategories, subscribeToTransactions, Category, Transaction } from "@/lib/db";
import { LogOut, LayoutDashboard, History, Settings, BrainCircuit, Wallet } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Image from "next/image";

export default function Home() {
  const { user, loading, signIn, logout } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (user) {
      const unsubCat = subscribeToCategories(user.uid, setCategories);
      const unsubTrans = subscribeToTransactions(user.uid, setTransactions);
      return () => {
        unsubCat();
        unsubTrans();
      };
    }
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F4F7F8]">
        <div className="max-w-4xl w-full grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-primary font-bold text-3xl">
              <Wallet className="h-8 w-8" />
              FinaChat AI
            </div>
            <h1 className="text-5xl font-extrabold text-slate-900 tracking-tight">
              Smarter Finance <br />
              <span className="text-primary">Starts Here.</span>
            </h1>
            <p className="text-lg text-slate-600 leading-relaxed">
              Organize your budget, track every transaction, and get personalized financial advice from our advanced AI advisor. All in one secure place.
            </p>
            <div className="flex gap-4">
              <Button onClick={signIn} size="lg" className="bg-accent hover:bg-accent/90 px-8 text-lg rounded-full">
                Get Started with Google
              </Button>
            </div>
          </div>
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden shadow-2xl border-4 border-white">
            <Image
              src="https://picsum.photos/seed/finance1/1200/800"
              alt="Financial Dashboard"
              fill
              className="object-cover"
              data-ai-hint="finance dashboard"
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-xl text-primary">
            <Wallet className="h-6 w-6" />
            FinaChat AI
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-sm font-medium">{user.displayName}</span>
              <span className="text-xs text-muted-foreground">{user.email}</span>
            </div>
            <Button variant="ghost" size="icon" onClick={logout} title="Logout">
              <LogOut className="h-5 w-5 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl">
        <Tabs defaultValue="dashboard" className="space-y-8">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <TabsList className="bg-white border shadow-sm p-1">
              <TabsTrigger value="dashboard" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                <LayoutDashboard className="h-4 w-4 mr-2" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="ai-advisor" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                <BrainCircuit className="h-4 w-4 mr-2" />
                AI Advisor
              </TabsTrigger>
              <TabsTrigger value="settings" className="data-[state=active]:bg-primary data-[state=active]:text-white">
                <Settings className="h-4 w-4 mr-2" />
                Setup
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="dashboard" className="space-y-8 outline-none">
            <div className="bg-white rounded-xl border p-6 shadow-sm">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                Log Transaction
              </h2>
              <TransactionForm categories={categories} />
            </div>

            <DashboardOverview categories={categories} transactions={transactions} />
          </TabsContent>

          <TabsContent value="ai-advisor" className="outline-none">
            <AiChat categories={categories} transactions={transactions} />
          </TabsContent>

          <TabsContent value="settings" className="outline-none">
            <CategoryManager categories={categories} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}