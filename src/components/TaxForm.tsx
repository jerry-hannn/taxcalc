'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { TaxCalculatorInputs, VestingSchedule } from '../types';
import { calculateTaxes } from '../lib/tax-calculator';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, Trash2, DollarSign, Calculator, TrendingUp, Landmark, RefreshCw, ArrowUpRight, Wallet, PieChart } from "lucide-react";

export default function TaxForm() {
  const [mounted, setMounted] = useState(false);
  const [inputs, setInputs] = useState<TaxCalculatorInputs>({
    year: 2025,
    filingStatus: 'single',
    state: 'CA',
    income: {
      baseSalary: 150000,
      startDate: '2025-01-01',
      bonuses: [],
      rsus: [],
    },
    deductions: {
      fourOhOneK: 23000,
      hsa: 4150,
      fsa: 0,
      healthInsurance: 2000,
      esppContributionRate: 0,
    },
  });

  useEffect(() => {
    setMounted(true);
  }, []);

  const [loadingPrices, setLoadingPrices] = useState<Record<number, boolean>>({});

  const fetchStockPrice = async (index: number, ticker: string) => {
    if (!ticker) return;
    setLoadingPrices(prev => ({ ...prev, [index]: true }));
    try {
      const res = await fetch(`/api/stock/${ticker}`);
      const data = await res.json();
      if (data.price) {
        const newRSUs = [...inputs.income.rsus];
        newRSUs[index].livePrice = data.price;
        handleInputChange('income.rsus', newRSUs);
      }
    } catch (e) {
      console.error('Failed to fetch price', e);
    } finally {
      setLoadingPrices(prev => ({ ...prev, [index]: false }));
    }
  };

  const result = useMemo(() => {
    try {
      return calculateTaxes(inputs);
    } catch (e) {
      console.error(e);
      return null;
    }
  }, [inputs]);

  if (!mounted) return <div className="min-h-screen bg-zinc-950" />;

  const handleInputChange = (path: string, value: string | number | unknown[]) => {
    const newInputs = { ...inputs };
    const keys = path.split('.');
    let current = newInputs as unknown as Record<string, unknown>;
    for (let i = 0; i < keys.length - 1; i++) {
      current = current[keys[i]] as Record<string, unknown>;
    }
    current[keys[keys.length - 1]] = value;
    setInputs(newInputs);
  };

  const addBonus = () => {
    const newBonuses = [...inputs.income.bonuses, { amount: 0, date: `${inputs.year}-03-15` }];
    handleInputChange('income.bonuses', newBonuses);
  };

  const removeBonus = (index: number) => {
    const newBonuses = inputs.income.bonuses.filter((_, i) => i !== index);
    handleInputChange('income.bonuses', newBonuses);
  };

  const addRSU = () => {
    const newRSUs = [...inputs.income.rsus, { 
      ticker: '', 
      grantAmount: 100000, 
      grantPrice: 100,
      vestingSchedule: 'quarterly' as VestingSchedule, 
      startDate: `${inputs.year}-01-01`, 
      vestingDurationYears: 4, 
      cliffMonths: 12, 
      customPercentages: [38, 32, 20, 10],
      livePrice: 100
    }];
    handleInputChange('income.rsus', newRSUs);
  };

  const removeRSU = (index: number) => {
    const newRSUs = inputs.income.rsus.filter((_, i) => i !== index);
    handleInputChange('income.rsus', newRSUs);
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start max-w-[1400px] mx-auto pb-20 px-6">
      <div className="xl:col-span-8 space-y-8">
        {/* Header Summary */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-2">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-1">Tax Projection</h1>
            <p className="text-zinc-400 font-medium text-base">Calculate your effective earnings and tax obligations.</p>
          </div>
          <div className="flex items-center gap-2.5 bg-zinc-900/80 border border-white/10 rounded-2xl px-5 py-2.5 shadow-2xl backdrop-blur-xl">
            <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)] animate-pulse"></span>
            <span className="text-[12px] font-black uppercase tracking-[0.15em] text-zinc-300">Live Engine</span>
          </div>
        </div>

        {/* Basic Info */}
        <Card className="bg-zinc-900/40 border-white/[0.05] backdrop-blur-xl shadow-none rounded-[2rem] overflow-hidden">
          <CardHeader className="pb-6 pt-8 px-8 border-b border-white/[0.02]">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-indigo-500/10 rounded-xl border border-indigo-500/20">
                <Landmark className="h-5 w-5 text-indigo-400" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-white tracking-tight">General Parameters</CardTitle>
                <CardDescription className="text-zinc-500 font-bold uppercase text-[9px] tracking-widest mt-0.5">Scope & Location</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8">
            <div className="space-y-3">
              <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">Tax Year</Label>
              <Select value={inputs.year.toString()} onValueChange={(v) => handleInputChange('year', parseInt(v || '2025'))}>
                <SelectTrigger className="h-12 bg-zinc-950/50 border-white/[0.1] rounded-xl focus:ring-2 focus:ring-indigo-500/40 text-base font-bold transition-all w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-white/[0.1] rounded-xl p-1 shadow-2xl">
                  <SelectItem value="2024" className="rounded-lg h-10 font-medium">2024 Fiscal</SelectItem>
                  <SelectItem value="2025" className="rounded-lg h-10 font-medium">2025 Fiscal</SelectItem>
                  <SelectItem value="2026" className="rounded-lg h-10 font-medium">2026 Fiscal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">Filing Status</Label>
              <Select value={inputs.filingStatus} onValueChange={(v) => handleInputChange('filingStatus', v || 'single')}>
                <SelectTrigger className="h-12 bg-zinc-950/50 border-white/[0.1] rounded-xl text-base font-bold w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-white/[0.1] rounded-xl p-1 shadow-2xl">
                  <SelectItem value="single" className="rounded-lg h-10 font-medium">Single Filer</SelectItem>
                  <SelectItem value="married_jointly" className="rounded-lg h-10 font-medium">Married Jointly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-3">
              <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">Location</Label>
              <Select value={inputs.state} onValueChange={(v) => handleInputChange('state', v || 'CA')}>
                <SelectTrigger className="h-12 bg-zinc-950/50 border-white/[0.1] rounded-xl text-base font-bold w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-zinc-900 border-white/[0.1] rounded-xl p-1 shadow-2xl">
                  <SelectItem value="CA" className="rounded-lg h-10 font-medium">California</SelectItem>
                  <SelectItem value="WA" className="rounded-lg h-10 font-medium">Washington</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        {/* Cash Compensation */}
        <Card className="bg-zinc-900/40 border-white/[0.05] backdrop-blur-xl shadow-none rounded-[2rem] overflow-hidden">
          <CardHeader className="pb-6 pt-8 px-8 border-b border-white/[0.02]">
            <div className="flex justify-between items-center w-full">
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 bg-green-500/10 rounded-xl border border-green-500/20">
                  <DollarSign className="h-5 w-5 text-green-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-white tracking-tight">Earnings</CardTitle>
                  <CardDescription className="text-zinc-500 font-bold uppercase text-[9px] tracking-widest mt-0.5">Salary & Bonuses</CardDescription>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={addBonus} className="h-9 px-4 text-[11px] font-black uppercase tracking-[0.1em] text-green-400 border-green-500/20 hover:bg-green-500/10 hover:text-green-300 gap-2 rounded-xl transition-all shadow-lg">
                <PlusCircle className="h-3.5 w-3.5" /> Add Bonus
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-8 space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <div className="space-y-3">
                <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">Annual Base Salary</Label>
                <div className="relative group">
                  <Input 
                    type="number" 
                    className="h-12 pl-10 bg-zinc-950 border-white/[0.1] rounded-xl text-xl font-bold text-white focus:border-green-500/40 transition-all shadow-inner w-full"
                    value={inputs.income.baseSalary}
                    onChange={(e) => handleInputChange('income.baseSalary', parseFloat(e.target.value) || 0)}
                  />
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-xl group-focus-within:text-green-500 transition-colors">$</span>
                </div>
              </div>
              <div className="space-y-3">
                <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">Start Date</Label>
                <Input 
                  type="date" 
                  className="h-12 bg-zinc-950 border-white/[0.1] rounded-xl text-base font-bold px-4 text-white focus:border-green-500/40 shadow-inner w-full"
                  value={inputs.income.startDate}
                  onChange={(e) => handleInputChange('income.startDate', e.target.value)}
                />
              </div>
            </div>

            {inputs.income.bonuses.length > 0 && (
              <div className="space-y-6 pt-2 animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="flex items-center gap-4">
                  <Separator className="flex-1 bg-white/[0.03]" />
                  <span className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-700 whitespace-nowrap px-3 py-1 bg-zinc-950/40 rounded-full border border-white/[0.02]">Supplemental</span>
                  <Separator className="flex-1 bg-white/[0.03]" />
                </div>
                {inputs.income.bonuses.map((bonus, index) => (
                  <div key={index} className="flex gap-6 items-end bg-zinc-950/40 p-6 rounded-2xl border border-white/[0.05] shadow-xl relative group">
                    <div className="flex-1 space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Amount</Label>
                      <div className="relative">
                        <Input 
                          type="number" 
                          className="h-11 pl-9 bg-zinc-900/50 border-white/[0.08] rounded-xl text-lg font-bold text-white w-full"
                          value={bonus.amount}
                          onChange={(e) => {
                            const newBonuses = [...inputs.income.bonuses];
                            newBonuses[index].amount = parseFloat(e.target.value) || 0;
                            handleInputChange('income.bonuses', newBonuses);
                          }}
                        />
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-600 font-bold text-lg">$</span>
                      </div>
                    </div>
                    <div className="flex-1 space-y-3">
                      <Label className="text-[10px] font-black uppercase tracking-widest text-zinc-500 ml-1">Pay Date</Label>
                      <Input 
                        type="date" 
                        className="h-11 bg-zinc-900/50 border-white/[0.08] rounded-xl text-base font-bold text-white w-full px-4"
                        value={bonus.date}
                        onChange={(e) => {
                          const newBonuses = [...inputs.income.bonuses];
                          newBonuses[index].date = e.target.value;
                          handleInputChange('income.bonuses', newBonuses);
                        }}
                      />
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeBonus(index)} className="h-11 w-11 text-zinc-600 hover:text-red-400 hover:bg-red-400/5 rounded-xl border border-white/[0.02] transition-all">
                      <Trash2 className="h-5 w-5" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Equity RSUs */}
        <Card className="bg-zinc-900/40 border-white/[0.05] backdrop-blur-xl shadow-none rounded-[2rem] overflow-hidden">
          <CardHeader className="pb-6 pt-8 px-8 border-b border-white/[0.02]">
            <div className="flex justify-between items-center w-full">
              <div className="flex items-center gap-3.5">
                <div className="p-2.5 bg-blue-500/10 rounded-xl border border-blue-500/20">
                  <TrendingUp className="h-5 w-5 text-blue-400" />
                </div>
                <div>
                  <CardTitle className="text-lg font-bold text-white tracking-tight">Equity & RSUs</CardTitle>
                  <CardDescription className="text-zinc-500 font-bold uppercase text-[9px] tracking-widest mt-0.5">Grants & Vesting</CardDescription>
                </div>
              </div>
              <Button variant="outline" size="sm" onClick={addRSU} className="h-9 px-4 text-[11px] font-black uppercase tracking-[0.1em] text-blue-400 border-blue-500/20 hover:bg-blue-500/10 hover:text-blue-300 gap-2 rounded-xl transition-all shadow-lg">
                <PlusCircle className="h-3.5 w-3.5" /> Add Grant
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-8 space-y-8">
            {inputs.income.rsus.map((rsu, index) => (
              <div key={index} className="p-8 bg-zinc-950/60 rounded-[1.75rem] border border-white/[0.06] space-y-10 animate-in fade-in zoom-in-98 relative shadow-2xl">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-500 ml-1">Ticker</Label>
                    <div className="flex gap-2">
                      <Input 
                        placeholder="AAPL"
                        className="h-12 bg-zinc-900 border-white/[0.1] rounded-xl font-mono uppercase font-black text-white text-lg px-4 w-full"
                        value={rsu.ticker}
                        onChange={(e) => {
                          const newRSUs = [...inputs.income.rsus];
                          newRSUs[index].ticker = e.target.value;
                          handleInputChange('income.rsus', newRSUs);
                        }}
                      />
                      <Button 
                        variant="secondary" 
                        size="icon" 
                        className="h-12 w-12 shrink-0 bg-zinc-800 hover:bg-zinc-700 border border-white/10 rounded-xl shadow-xl transition-all"
                        onClick={() => fetchStockPrice(index, rsu.ticker)}
                        disabled={loadingPrices[index]}
                      >
                        <RefreshCw className={`h-4 w-4 text-zinc-300 ${loadingPrices[index] ? 'animate-spin' : ''}`} />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-500 ml-1">Grant Size ($)</Label>
                    <div className="relative">
                      <Input 
                        type="number" 
                        className="h-12 pl-10 bg-zinc-900 border-white/[0.1] rounded-xl font-black text-white text-lg w-full"
                        value={rsu.grantAmount}
                        onChange={(e) => {
                          const newRSUs = [...inputs.income.rsus];
                          newRSUs[index].grantAmount = parseFloat(e.target.value) || 0;
                          handleInputChange('income.rsus', newRSUs);
                        }}
                      />
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600 font-black text-lg">$</span>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-500 ml-1">Grant Price</Label>
                    <Input 
                      type="number" 
                      className="h-12 bg-zinc-900 border-white/[0.1] rounded-xl font-bold text-white text-lg px-4 w-full"
                      value={rsu.grantPrice}
                      onChange={(e) => {
                        const newRSUs = [...inputs.income.rsus];
                        newRSUs[index].grantPrice = parseFloat(e.target.value) || 0;
                        handleInputChange('income.rsus', newRSUs);
                      }}
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-blue-400 ml-1">Live Price ($)</Label>
                    <Input 
                      type="number" 
                      className="h-12 bg-blue-500/[0.05] border-blue-500/20 rounded-xl font-black text-blue-400 text-xl px-4 shadow-inner w-full"
                      value={rsu.livePrice || 0}
                      onChange={(e) => {
                        const newRSUs = [...inputs.income.rsus];
                        newRSUs[index].livePrice = parseFloat(e.target.value) || 0;
                        handleInputChange('income.rsus', newRSUs);
                      }}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-500 ml-1">Freq.</Label>
                    <Select value={rsu.vestingSchedule} onValueChange={(v) => {
                      const newRSUs = [...inputs.income.rsus];
                      newRSUs[index].vestingSchedule = v as VestingSchedule;
                      handleInputChange('income.rsus', newRSUs);
                    }}>
                      <SelectTrigger className="h-12 bg-zinc-900 border-white/[0.1] rounded-xl text-base font-bold w-full">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-zinc-900 border-white/[0.1] rounded-xl p-1 shadow-2xl">
                        <SelectItem value="monthly" className="rounded-lg h-10 font-medium">Monthly</SelectItem>
                        <SelectItem value="quarterly" className="rounded-lg h-10 font-medium">Quarterly</SelectItem>
                        <SelectItem value="yearly" className="rounded-lg h-10 font-medium">Yearly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-500 ml-1">Vest Start</Label>
                    <Input 
                      type="date" 
                      className="h-12 bg-zinc-900 border-white/[0.1] rounded-xl text-base font-bold px-4 text-white w-full"
                      value={rsu.startDate}
                      onChange={(e) => {
                        const newRSUs = [...inputs.income.rsus];
                        newRSUs[index].startDate = e.target.value;
                        handleInputChange('income.rsus', newRSUs);
                      }}
                    />
                  </div>
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.15em] text-zinc-500 ml-1">Cliff (mo)</Label>
                    <Input 
                      type="number" 
                      className="h-12 bg-zinc-900 border-white/[0.1] rounded-xl text-lg font-bold px-4 text-white w-full"
                      value={rsu.cliffMonths}
                      onChange={(e) => {
                        const newRSUs = [...inputs.income.rsus];
                        newRSUs[index].cliffMonths = parseInt(e.target.value) || 0;
                        handleInputChange('income.rsus', newRSUs);
                      }}
                    />
                  </div>
                </div>

                <div className="space-y-5">
                  <div className="flex items-center gap-4 mb-1">
                    <span className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-600 px-1 whitespace-nowrap">Vesting Mix</span>
                    <Separator className="flex-1 bg-white/[0.03]" />
                  </div>
                  <div className="grid grid-cols-4 gap-6 bg-zinc-900/50 p-6 rounded-2xl border border-white/[0.04]">
                    {[0, 1, 2, 3].map((year) => (
                      <div key={year} className="space-y-3">
                        <Label className="text-[9px] font-black uppercase text-zinc-500 tracking-[0.05em] text-center block">Year {year + 1}</Label>
                        <div className="relative">
                          <Input 
                            type="number" 
                            className="h-10 text-center text-lg font-black rounded-xl bg-zinc-950 border-white/[0.1] text-white w-full"
                            value={rsu.customPercentages?.[year] || 25}
                            onChange={(e) => {
                              const newRSUs = [...inputs.income.rsus];
                              const newPerc = [...(rsu.customPercentages || [25, 25, 25, 25])];
                              newPerc[year] = parseFloat(e.target.value) || 0;
                              newRSUs[index].customPercentages = newPerc;
                              handleInputChange('income.rsus', newRSUs);
                            }}
                          />
                          <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-zinc-600">%</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-white/[0.03]">
                  <div className="px-5 py-2 bg-zinc-900 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-[0.15em] text-zinc-400">
                    Grant: <span className="text-white ml-1 font-black text-[12px]">{(rsu.grantAmount / (rsu.grantPrice || 1)).toFixed(1)} Units</span>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => removeRSU(index)} className="h-10 px-5 text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 hover:text-red-400 hover:bg-red-400/5 rounded-xl transition-all">
                    <Trash2 className="h-4.5 w-4.5 mr-2" /> Remove
                  </Button>
                </div>
              </div>
            ))}
            {inputs.income.rsus.length === 0 && (
              <div className="py-16 flex flex-col items-center justify-center border-2 border-dashed border-white/[0.06] rounded-[2.5rem] bg-zinc-950/40 group hover:border-white/[0.15] transition-all duration-500 cursor-pointer shadow-inner relative overflow-hidden" onClick={addRSU}>
                <div className="p-5 bg-zinc-900 border border-white/5 rounded-2xl mb-5 group-hover:scale-110 transition-all duration-500 shadow-2xl relative z-10">
                  <TrendingUp className="h-8 w-8 text-zinc-600 group-hover:text-blue-400" />
                </div>
                <p className="text-lg font-black text-white tracking-tight relative z-10">Initialize Equity Schedule</p>
                <p className="text-[12px] font-black uppercase tracking-[0.15em] text-zinc-600 mt-2 relative z-10">Define your RSU grant parameters</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Pre-Tax Deductions */}
        <Card className="bg-zinc-900/40 border-white/[0.03] backdrop-blur-xl shadow-none rounded-[2rem] overflow-hidden">
          <CardHeader className="pb-6 pt-8 px-8 border-b border-white/[0.02]">
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 bg-orange-500/10 rounded-xl border border-orange-500/20">
                <Calculator className="h-5 w-5 text-orange-400" />
              </div>
              <div>
                <CardTitle className="text-lg font-bold text-white tracking-tight">Pre-Tax Efficiency</CardTitle>
                <CardDescription className="text-zinc-500 font-bold uppercase text-[9px] tracking-widest mt-0.5">Exemptions & Limits</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-3 gap-8 p-8 pt-8">
            <div className="space-y-3">
              <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">401k / IRA</Label>
              <div className="relative group">
                <Input 
                  type="number" 
                  className="h-12 pl-10 bg-zinc-950 border-white/[0.1] rounded-xl text-lg font-bold text-white focus:border-orange-500/40 transition-all shadow-inner w-full"
                  value={inputs.deductions.fourOhOneK}
                  onChange={(e) => handleInputChange('deductions.fourOhOneK', parseFloat(e.target.value) || 0)}
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-lg group-focus-within:text-orange-500 transition-colors">$</span>
              </div>
            </div>
            <div className="space-y-3">
              <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">HSA / FSA</Label>
              <div className="relative group">
                <Input 
                  type="number" 
                  className="h-12 pl-10 bg-zinc-950 border-white/[0.1] rounded-xl text-lg font-bold text-white focus:border-orange-500/40 transition-all shadow-inner w-full"
                  value={inputs.deductions.hsa}
                  onChange={(e) => handleInputChange('deductions.hsa', parseFloat(e.target.value) || 0)}
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-lg group-focus-within:text-orange-500 transition-colors">$</span>
              </div>
            </div>
            <div className="space-y-3">
              <Label className="text-[11px] font-black uppercase tracking-[0.1em] text-zinc-500 ml-1">Health Premiums</Label>
              <div className="relative group">
                <Input 
                  type="number" 
                  className="h-12 pl-10 bg-zinc-950 border-white/[0.1] rounded-xl text-lg font-bold text-white focus:border-orange-500/40 transition-all shadow-inner w-full"
                  value={inputs.deductions.healthInsurance}
                  onChange={(e) => handleInputChange('deductions.healthInsurance', parseFloat(e.target.value) || 0)}
                />
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-500 font-bold text-lg group-focus-within:text-orange-500 transition-colors">$</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Side Summary Panel */}
      <div className="xl:col-span-4 space-y-8 lg:sticky lg:top-8">
        {result && (
          <div className="space-y-8">
            <Card className="bg-indigo-600 border-none shadow-[0_32px_64px_-10px_rgba(79,70,229,0.4)] rounded-[2.25rem] overflow-hidden text-white transition-all hover:translate-y-[-4px] active:scale-[0.99] duration-500">
              <CardContent className="p-10 space-y-10">
                <div className="flex justify-between items-start">
                  <div className="space-y-2.5">
                    <p className="text-[11px] font-black uppercase tracking-[0.2em] text-indigo-100/60 ml-1">Annual Net Pay</p>
                    <h2 className="text-5xl font-black tracking-tighter leading-none flex items-start gap-1">
                      <span className="text-2xl text-indigo-100/50 mt-1">$</span>
                      {result.netPay.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </h2>
                  </div>
                  <div className="p-3 bg-white/10 rounded-[1.25rem] backdrop-blur-xl border border-white/10">
                    <Wallet className="h-6 w-6 text-indigo-50" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-5">
                  <div className="p-5 bg-white/5 rounded-[1.75rem] backdrop-blur-md border border-white/5 shadow-inner">
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100/50 mb-1.5">Monthly</p>
                    <p className="text-2xl font-black tracking-tighter">${(result.netPay / 12).toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                  </div>
                  <div className="p-5 bg-white/5 rounded-[1.75rem] backdrop-blur-md border border-white/5 shadow-inner">
                    <p className="text-[10px] font-black uppercase tracking-widest text-indigo-100/50 mb-1.5">Eff. Rate</p>
                    <p className="text-2xl font-black tracking-tighter">{(result.effectiveTaxRate * 100).toFixed(1)}%</p>
                  </div>
                </div>

                <div className="pt-2">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-[0.2em] text-indigo-100/80 mb-3 px-1.5">
                    <span>Fiscal Velocity</span>
                    <span className="text-white font-black">{Math.min(100, Math.floor((result.netPay / 250000) * 100))}%</span>
                  </div>
                  <div className="h-3 bg-black/30 rounded-full overflow-hidden p-0.5 border border-white/5 shadow-inner">
                    <div className="h-full bg-gradient-to-r from-indigo-200 to-white rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(255,255,255,0.3)]" style={{ width: `${Math.min(100, (result.netPay / 250000) * 100)}%` }} />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-zinc-900 border-white/[0.04] shadow-none rounded-[2.25rem] overflow-hidden backdrop-blur-xl">
              <CardHeader className="pb-6 pt-10 px-10">
                <div className="flex items-center gap-3.5">
                  <div className="p-2.5 bg-zinc-800 border border-white/5 rounded-2xl">
                    <PieChart className="h-5 w-5 text-indigo-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg font-black text-white tracking-tight">Fiscal Projection</CardTitle>
                    <CardDescription className="text-zinc-600 font-bold uppercase text-[8px] tracking-[0.2em] mt-0.5">Breakdown & Delta</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-10 pt-2 space-y-10">
                <div className="space-y-5 bg-white/[0.01] p-7 rounded-[1.75rem] border border-white/[0.02] shadow-inner">
                  <div className="flex justify-between items-center group">
                    <span className="text-[13px] font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors tracking-tight">Gross Earnings</span>
                    <span className="font-black text-white tracking-tight text-[14px]">${result.grossIncome.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center group">
                    <span className="text-[13px] font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors tracking-tight">Total Liability</span>
                    <span className="font-black text-red-500/90 tracking-tight text-[14px]">-${result.taxBreakdown.totalTaxLiability.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between items-center group">
                    <span className="text-[13px] font-bold text-zinc-500 group-hover:text-zinc-300 transition-colors tracking-tight">Withholdings</span>
                    <span className="font-black text-green-500/90 tracking-tight text-[14px]">+${result.taxBreakdown.estimatedWithholdings.toLocaleString()}</span>
                  </div>
                </div>

                <div className="p-10 bg-zinc-950/80 rounded-[2.25rem] border-2 border-white/[0.03] space-y-6 shadow-2xl relative overflow-hidden group hover:border-indigo-500/15 transition-all duration-700">
                  <div className="absolute top-0 right-0 w-40 h-48 bg-indigo-500/[0.02] blur-[70px] rounded-full group-hover:bg-indigo-500/5 transition-all duration-1000"></div>
                  <div className="flex justify-between items-center relative z-10">
                    <span className="text-[11px] font-black tracking-[0.2em] text-zinc-500 uppercase ml-1">April Projection</span>
                    <Badge className={`${result.owedOrRefunded >= 0 ? 'bg-green-500 text-black shadow-[0_0_12px_rgba(34,197,94,0.3)]' : 'bg-red-500 text-white shadow-[0_0_12px_rgba(239,68,68,0.4)]'} border-none font-black text-[9px] uppercase tracking-[0.1em] rounded-lg px-4 py-1.5`}>
                      {result.owedOrRefunded >= 0 ? 'Refund' : 'Owed'}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-3 justify-center relative z-10">
                    <p className={`text-6xl font-black tracking-tighter ${result.owedOrRefunded >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                      <span className="text-2xl opacity-40 mr-0.5">$</span>{Math.abs(result.owedOrRefunded).toLocaleString(undefined, { maximumFractionDigits: 0 })}
                    </p>
                    <div className={`p-2.5 rounded-xl bg-zinc-900 border border-white/5 shadow-xl transition-all duration-700 group-hover:scale-110 ${result.owedOrRefunded >= 0 ? 'rotate-0' : 'rotate-90'}`}>
                      <ArrowUpRight className={`h-5 w-5 ${result.owedOrRefunded >= 0 ? 'text-green-400' : 'text-red-400'}`} />
                    </div>
                  </div>
                  <p className="text-center text-[10px] font-black text-zinc-600 uppercase tracking-[0.2em] leading-relaxed relative z-10 px-2 opacity-80">
                    Standard IRS Withholding Logic Applied
                  </p>
                </div>

                <div className="space-y-7 pt-2">
                  <p className="text-[11px] font-black uppercase tracking-[0.25em] text-zinc-600 ml-1">Allocation Mix</p>
                  <div className="space-y-6">
                    {[
                      { label: 'Federal Income', val: result.taxBreakdown.federalIncomeTax, color: 'bg-indigo-500' },
                      { label: 'State & Local', val: result.taxBreakdown.stateIncomeTax, color: 'bg-blue-400' },
                      { label: 'FICA / Medicare', val: result.taxBreakdown.socialSecurityTax + result.taxBreakdown.medicareTax, color: 'bg-zinc-600' }
                    ].map((item) => (
                      <div key={item.label} className="space-y-2.5">
                        <div className="flex justify-between text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                          <span>{item.label}</span>
                          <span className="text-white font-black text-[12px]">${item.val.toLocaleString()}</span>
                        </div>
                        <div className="h-2.5 bg-zinc-800/40 rounded-full overflow-hidden p-0.5 border border-white/5 shadow-inner">
                          <div className={`h-full ${item.color} rounded-full transition-all duration-1000 ease-out shadow-[0_0_8px_rgba(0,0,0,0.5)]`} style={{ width: `${Math.max(3, (item.val / result.taxBreakdown.totalTaxLiability) * 100)}%` }} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
