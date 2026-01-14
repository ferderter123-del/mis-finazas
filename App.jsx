import React, { useState, useEffect, useMemo } from 'react';
import { 
  PlusCircle, 
  MinusCircle, 
  Wallet, 
  PieChart, 
  History, 
  TrendingUp, 
  BookOpen, 
  Coffee, 
  Home, 
  Smartphone,
  Trash2,
  Calendar,
  AlertCircle,
  CreditCard,
  Banknote,
  Lightbulb,
  BarChart3,
  ArrowRight,
  ShieldCheck,
  Zap,
  PiggyBank
} from 'lucide-react';

const CATEGORIES = {
  EXPENSE: [
    { id: 'food', name: 'Comida/Cafetería', icon: <Coffee className="w-4 h-4" />, color: 'bg-orange-500' },
    { id: 'rent', name: 'Alquiler/Resid', icon: <Home className="w-4 h-4" />, color: 'bg-blue-500' },
    { id: 'study', name: 'Material Estudio', icon: <BookOpen className="w-4 h-4" />, color: 'bg-purple-500' },
    { id: 'transport', name: 'Transporte', icon: <Smartphone className="w-4 h-4" />, color: 'bg-green-500' },
    { id: 'leisure', name: 'Ocio/Salidas', icon: <TrendingUp className="w-4 h-4" />, color: 'bg-pink-500' },
    { id: 'others', name: 'Otros Gastos', icon: <AlertCircle className="w-4 h-4" />, color: 'bg-gray-500' },
  ],
  INCOME: [
    { id: 'allowance', name: 'Mesada/Padres', icon: <Wallet className="w-4 h-4" />, color: 'bg-emerald-500' },
    { id: 'job', name: 'Trabajo/Beca', icon: <TrendingUp className="w-4 h-4" />, color: 'bg-indigo-500' },
    { id: 'other_in', name: 'Otros Ingresos', icon: <PlusCircle className="w-4 h-4" />, color: 'bg-teal-500' },
  ]
};

const ACCOUNTS = {
  WALLET: { id: 'wallet', name: 'Billetera', icon: <Banknote className="w-4 h-4" />, color: 'text-amber-600', bgColor: 'bg-amber-100' },
  BANK: { id: 'bank', name: 'Banco (Ahorros)', icon: <CreditCard className="w-4 h-4" />, color: 'text-blue-600', bgColor: 'bg-blue-100' }
};

export default function App() {
  // Cargar datos iniciales de LocalStorage si existen
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('vasquez_finance_data');
    return saved ? JSON.parse(saved) : [
      { id: 1, type: 'INCOME', amount: 1000, category: 'allowance', account: 'bank', note: 'Depósito Mesada Inicial', date: new Date().toISOString() }
    ];
  });
  
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('EXPENSE');
  const [category, setCategory] = useState(CATEGORIES.EXPENSE[0].id);
  const [account, setAccount] = useState('wallet');
  const [note, setNote] = useState('');
  const [budget, setBudget] = useState(1500);

  // Guardar en LocalStorage cada vez que cambien las transacciones
  useEffect(() => {
    localStorage.setItem('vasquez_finance_data', JSON.stringify(transactions));
  }, [transactions]);

  const totals = useMemo(() => {
    const calc = (accType) => {
      const trans = transactions.filter(t => t.account === accType);
      const inc = trans.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
      const exp = trans.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);
      return inc - exp;
    };

    const walletBalance = calc('wallet');
    const bankBalance = calc('bank');
    const totalIncome = transactions.filter(t => t.type === 'INCOME').reduce((a, b) => a + b.amount, 0);
    const totalExpenses = transactions.filter(t => t.type === 'EXPENSE').reduce((a, b) => a + b.amount, 0);

    const needsTarget = totalIncome * 0.50;
    const wantsTarget = totalIncome * 0.30;
    const savingsTarget = totalIncome * 0.20;

    const spentNeeds = transactions
      .filter(t => t.type === 'EXPENSE' && ['food', 'rent', 'transport', 'study'].includes(t.category))
      .reduce((a, b) => a + b.amount, 0);
    
    const spentWants = transactions
      .filter(t => t.type === 'EXPENSE' && ['leisure', 'others'].includes(t.category))
      .reduce((a, b) => a + b.amount, 0);

    return { 
      wallet: walletBalance, 
      bank: bankBalance, 
      total: walletBalance + bankBalance,
      expenses: totalExpenses,
      income: totalIncome,
      rule50: needsTarget - spentNeeds,
      rule30: wantsTarget - spentWants,
      rule20: savingsTarget
    };
  }, [transactions]);

  const stats = useMemo(() => {
    const byCategory = transactions
      .filter(t => t.type === 'EXPENSE')
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});

    const today = new Date().toLocaleDateString('es-BO');
    const dailyExpenses = transactions
      .filter(t => t.type === 'EXPENSE' && new Date(t.date).toLocaleDateString('es-BO') === today)
      .reduce((acc, t) => acc + t.amount, 0);

    return { byCategory, dailyExpenses };
  }, [transactions]);

  const addTransaction = (e) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) return;

    const newTransaction = {
      id: Date.now(),
      type,
      amount: parseFloat(amount),
      category,
      account,
      note: note || 'Sin nota',
      date: new Date().toISOString(),
    };

    setTransactions([newTransaction, ...transactions]);
    setAmount('');
    setNote('');
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const getCategoryData = (catId, type) => {
    return CATEGORIES[type].find(c => c.id === catId) || { name: 'Desconocido', icon: <AlertCircle />, color: 'bg-gray-400' };
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-indigo-700">FinanzasPersonales Vasquez</h1>
            <p className="text-slate-500">Control de gastos universitarios en Bolivianos</p>
          </div>
          
          <div className="flex flex-wrap gap-4">
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 min-w-[160px]">
              <div className={`p-3 ${ACCOUNTS.WALLET.bgColor} rounded-full ${ACCOUNTS.WALLET.color}`}>
                {ACCOUNTS.WALLET.icon}
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Billetera</p>
                <p className="text-lg font-bold">Bs {totals.wallet.toFixed(2)}</p>
              </div>
            </div>
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4 min-w-[160px]">
              <div className={`p-3 ${ACCOUNTS.BANK.bgColor} rounded-full ${ACCOUNTS.BANK.color}`}>
                {ACCOUNTS.BANK.icon}
              </div>
              <div>
                <p className="text-[10px] text-slate-400 uppercase font-bold">Banco/Ahorro</p>
                <p className="text-lg font-bold">Bs {totals.bank.toFixed(2)}</p>
              </div>
            </div>
            <div className="bg-indigo-700 p-4 rounded-2xl shadow-lg text-white flex items-center gap-4 min-w-[160px]">
              <div className="p-3 bg-indigo-600/50 rounded-full">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] opacity-70 uppercase font-bold">Saldo Total</p>
                <p className="text-lg font-bold">Bs {totals.total.toFixed(2)}</p>
              </div>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          <div className="md:col-span-4 space-y-6">
            <section className="bg-white p-6 rounded-3xl shadow-md border border-slate-100">
              <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-indigo-500" /> Nueva Transacción
              </h2>
              <form onSubmit={addTransaction} className="space-y-4">
                <div className="flex bg-slate-100 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => { setType('EXPENSE'); setCategory(CATEGORIES.EXPENSE[0].id); }}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${type === 'EXPENSE' ? 'bg-white shadow-sm text-red-600' : 'text-slate-500'}`}
                  >
                    Gasto
                  </button>
                  <button
                    type="button"
                    onClick={() => { setType('INCOME'); setCategory(CATEGORIES.INCOME[0].id); }}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${type === 'INCOME' ? 'bg-white shadow-sm text-emerald-600' : 'text-slate-500'}`}
                  >
                    Ingreso
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 text-center">Monto (Bs)</label>
                    <input
                      type="number"
                      step="0.10"
                      value={amount}
                      onChange={(e) => setAmount(e.target.value)}
                      placeholder="0.00"
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none font-bold text-center"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 text-center">Cuenta</label>
                    <select
                      value={account}
                      onChange={(e) => setAccount(e.target.value)}
                      className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                    >
                      <option value="wallet">Billetera</option>
                      <option value="bank">Banco</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Categoría</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                  >
                    {CATEGORIES[type].map(cat => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Nota</label>
                  <input
                    type="text"
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Ej. Fotocopias"
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 rounded-xl font-bold text-white transition-all shadow-lg ${type === 'EXPENSE' ? 'bg-red-500 hover:bg-red-600' : 'bg-emerald-500 hover:bg-emerald-600'}`}
                >
                  Registrar en {account === 'wallet' ? 'Billetera' : 'Banco'}
                </button>
              </form>
            </section>

            <section className="bg-amber-50 p-6 rounded-3xl border border-amber-200">
              <h2 className="text-amber-800 font-bold mb-4 flex items-center gap-2 text-sm">
                <Lightbulb className="w-5 h-5" /> Tips Vasquez
              </h2>
              <ul className="space-y-3">
                <li className="flex gap-2 text-xs text-amber-900 bg-white/50 p-2 rounded-lg">
                  <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
                  <span><strong>Regla 50/30/20:</strong> Necesidades (50%), Deseos (30%) y Ahorro (20%).</span>
                </li>
                <li className="flex gap-2 text-xs text-amber-900 bg-white/50 p-2 rounded-lg">
                  <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
                  <span><strong>Datos Seguros:</strong> Tus datos se guardan solo en este dispositivo.</span>
                </li>
              </ul>
            </section>
          </div>

          <div className="md:col-span-8 space-y-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
               <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-indigo-500" /> Distribución Actual (Regla 50/30/20)
               </h3>
               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-100">
                     <div className="flex items-center gap-2 text-emerald-700 mb-1">
                        <ShieldCheck className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase">Necesidades</span>
                     </div>
                     <p className="text-xl font-bold text-emerald-800">Bs {Math.max(0, totals.rule50).toFixed(2)}</p>
                  </div>
                  <div className="bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                     <div className="flex items-center gap-2 text-indigo-700 mb-1">
                        <Zap className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase">Deseos</span>
                     </div>
                     <p className="text-xl font-bold text-indigo-800">Bs {Math.max(0, totals.rule30).toFixed(2)}</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-2xl border border-purple-100">
                     <div className="flex items-center gap-2 text-purple-700 mb-1">
                        <PiggyBank className="w-4 h-4" />
                        <span className="text-[10px] font-bold uppercase">Ahorro</span>
                     </div>
                     <p className="text-xl font-bold text-purple-800">Bs {totals.rule20.toFixed(2)}</p>
                  </div>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-bold text-slate-700 flex items-center gap-2">
                    <BarChart3 className="w-4 h-4 text-indigo-500" /> Resumen Diario
                  </h3>
                  <span className="text-[10px] text-slate-400 font-bold uppercase">{new Date().toLocaleDateString('es-BO')}</span>
                </div>
                <div className="flex items-end gap-2">
                  <p className="text-3xl font-bold">Bs {stats.dailyExpenses.toFixed(2)}</p>
                  <p className="text-xs text-slate-400 mb-1">gastados hoy</p>
                </div>
              </div>

              <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 overflow-hidden relative">
                <h3 className="font-bold text-slate-700 mb-4 flex items-center gap-2">
                  <PieChart className="w-4 h-4 text-indigo-500" /> Gastos por Categoría
                </h3>
                <div className="space-y-2">
                  {Object.entries(stats.byCategory).length === 0 ? (
                    <p className="text-xs text-slate-400 italic">No hay gastos registrados.</p>
                  ) : (
                    Object.entries(stats.byCategory).slice(0, 3).map(([catId, val]) => {
                      const cat = CATEGORIES.EXPENSE.find(c => c.id === catId);
                      return (
                        <div key={catId} className="flex items-center justify-between text-xs">
                          <span className="text-slate-500">{cat?.name}</span>
                          <span className="font-bold">Bs {val.toFixed(0)}</span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <section className="bg-white rounded-3xl shadow-md border border-slate-100 overflow-hidden">
              <div className="p-6 border-b border-slate-50 flex justify-between items-center bg-slate-50/50">
                <h2 className="text-lg font-bold flex items-center gap-2 text-slate-700">
                  <History className="w-5 h-5 text-indigo-500" /> Historial de Actividad
                </h2>
                <button 
                  onClick={() => { if(confirm('¿Borrar todo el historial?')) setTransactions([]); }}
                  className="text-[10px] text-red-400 font-bold hover:text-red-600 transition-colors uppercase"
                >
                  Limpiar Todo
                </button>
              </div>
              
              <div className="max-h-[500px] overflow-y-auto">
                {transactions.length === 0 ? (
                  <div className="p-12 text-center text-slate-400 italic font-medium">
                    <p>No hay movimientos registrados.</p>
                  </div>
                ) : (
                  transactions.map((t) => {
                    const cat = getCategoryData(t.category, t.type);
                    const accInfo = ACCOUNTS[t.account.toUpperCase()];
                    return (
                      <div key={t.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors border-b border-slate-50 group">
                        <div className="flex items-center gap-4">
                          <div className={`p-3 rounded-2xl text-white ${cat.color} shadow-sm`}>
                            {cat.icon}
                          </div>
                          <div>
                            <p className="font-bold text-slate-800 leading-none mb-1">{t.note}</p>
                            <div className="flex items-center gap-2 text-[10px]">
                              <span className="font-bold text-indigo-500 uppercase">{cat.name}</span>
                              <span className="text-slate-300">•</span>
                              <span className={`flex items-center gap-1 font-semibold ${accInfo.color}`}>
                                {accInfo.icon} {accInfo.name}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-slate-400 uppercase">{new Date(t.date).toLocaleDateString('es-BO')}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-right">
                          <p className={`font-bold text-lg ${t.type === 'INCOME' ? 'text-emerald-500' : 'text-slate-700'}`}>
                            {t.type === 'INCOME' ? '+' : '-'}Bs {t.amount.toFixed(2)}
                          </p>
                          <button 
                            onClick={() => deleteTransaction(t.id)}
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all md:opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        </div>
      </div>
      
      <footer className="mt-12 text-center text-slate-400 text-[10px] font-bold uppercase tracking-widest">
        UniFinance Bolivia • Vasquez Finance App 🇧🇴
      </footer>
    </div>
  );
}