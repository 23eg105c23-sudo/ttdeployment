import React, { useState, useEffect } from 'react';
import { PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer, Legend, CartesianGrid } from 'recharts';
import { Settings, LogOut, TrendingUp, AlertCircle, CheckCircle, Target, Activity } from 'lucide-react';

function Dashboard({ user, onLogout }) {
  const [formData, setFormData] = useState({
    salary: '',
    expenses: '',
    savings: '',
    debts: ''
  });
  
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [goals, setGoals] = useState([]);
  
  const [newGoal, setNewGoal] = useState({ title: '', targetAmount: '', currentAmount: '' });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchHistory();
    fetchGoals();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`http://localhost:8080/api/finance/history/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data.reverse()); // latest at the end for line chart
        if (data.length > 0) {
          setResult(data[data.length - 1]); // Set most recent as current result
        }
      }
    } catch (err) {
      console.error('Could not fetch history');
    }
  };

  const fetchGoals = async () => {
    try {
      const res = await fetch(`http://localhost:8080/api/goals/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setGoals(data);
      }
    } catch (err) {
      console.error('Could not fetch goals');
    }
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        userId: user.id,
        salary: Number(formData.salary),
        expenses: Number(formData.expenses),
        savings: Number(formData.savings),
        debts: Number(formData.debts)
      };

      const response = await fetch('http://localhost:8080/api/finance/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        await fetchHistory();
        // Clear form
        setFormData({ salary: '', expenses: '', savings: '', debts: '' });
      } else {
        setError('Failed to calculate score. Please try again.');
      }
    } catch (err) {
      setError('Cannot connect to server. Ensure backend is running.');
    } finally {
      setLoading(false);
    }
  };

  const handleAddGoal = async (e) => {
    e.preventDefault();
    if (!newGoal.title || !newGoal.targetAmount) return;

    try {
      const payload = {
        userId: user.id,
        title: newGoal.title,
        targetAmount: Number(newGoal.targetAmount),
        currentAmount: Number(newGoal.currentAmount || 0)
      };

      const res = await fetch('http://localhost:8080/api/goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        fetchGoals();
        setNewGoal({ title: '', targetAmount: '', currentAmount: '' });
      }
    } catch (err) {
      console.error('Failed to add goal');
    }
  };

  const handleDeleteGoal = async (id) => {
    try {
      await fetch(`http://localhost:8080/api/goals/${id}`, { method: 'DELETE' });
      fetchGoals();
    } catch (err) {
      console.error('Failed to delete goal');
    }
  };

  const getScoreClass = (score) => {
    if (score >= 80) return 'excellent';
    if (score >= 60) return 'good';
    if (score >= 40) return 'warning';
    return 'danger';
  };

  const COLORS = ['#ef4444', '#10b981', '#f59e0b']; // Expenses, Savings, Debts

  const getPieData = () => {
    if (!result) return [];
    return [
      { name: 'Expenses', value: result.expenses },
      { name: 'Savings', value: result.savings },
      { name: 'Debts', value: result.debts }
    ].filter(item => item.value > 0);
  };

  const getBarData = () => {
    if (!result) return [];
    return [
      { name: 'Financial Overview', Income: result.salary, Expenses: result.expenses, Savings: result.savings, Debts: result.debts }
    ];
  };

  const getHistoryData = () => {
    return history.map((h, i) => ({
      name: `Calc ${i+1}`,
      Score: h.score
    }));
  };

  return (
    <div>
      <nav className="navbar">
        <h1>Financial Scorer</h1>
        <div className="navbar-user">
          <span>Welcome, {user.name || user.username}</span>
          <button className="btn-outline" onClick={onLogout} title="Logout">
            <LogOut size={18} />
          </button>
        </div>
      </nav>

      <div className="dashboard-container">
        <div className="grid">
          {/* Left Column: Form & Goals */}
          <div>
            <div className="card">
              <h3><Settings size={20} /> Enter Financial Details</h3>
              <p style={{color: 'var(--text-secondary)', marginBottom: '1.5rem', fontSize: '0.9rem'}}>
                Provide your monthly figures to calculation your financial health.
              </p>
              
              {error && <div className="error"><AlertCircle size={16} style={{marginRight: '8px', verticalAlign: 'middle'}}/>{error}</div>}

              <form onSubmit={handleCalculate}>
                <div className="form-group">
                  <label>Monthly Salary ($)</label>
                  <input 
                    type="number" required min="1"
                    value={formData.salary} onChange={(e) => setFormData({...formData, salary: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Monthly Expenses ($)</label>
                  <input 
                    type="number" required min="0"
                    value={formData.expenses} onChange={(e) => setFormData({...formData, expenses: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Monthly Savings ($)</label>
                  <input 
                    type="number" required min="0"
                    value={formData.savings} onChange={(e) => setFormData({...formData, savings: e.target.value})}
                  />
                </div>
                <div className="form-group">
                  <label>Total Outstanding Debts ($)</label>
                  <input 
                    type="number" required min="0"
                    value={formData.debts} onChange={(e) => setFormData({...formData, debts: e.target.value})}
                  />
                </div>
                <button type="submit" className="btn-primary" disabled={loading} style={{marginTop: '1rem'}}>
                  {loading ? 'Analyzing...' : 'Calculate Score'}
                </button>
              </form>
            </div>

            <div className="card">
              <h3><Target size={20} /> Goal Tracker</h3>
              <div className="goals-list">
                {goals.length === 0 ? <p style={{color: 'var(--text-secondary)', fontSize: '0.9rem'}}>No goals set yet.</p> : null}
                
                {goals.map(goal => {
                  const percentage = Math.min(100, (goal.currentAmount / goal.targetAmount) * 100).toFixed(1);
                  return (
                    <div key={goal.id} className="goal-item">
                      <button className="delete-goal" onClick={() => handleDeleteGoal(goal.id)}>✕</button>
                      <div className="goal-header">
                        <span className="goal-title">{goal.title}</span>
                        <span className="goal-amounts">${goal.currentAmount} / ${goal.targetAmount}</span>
                      </div>
                      <div className="progress-bar-bg">
                        <div className="progress-bar-fill" style={{width: `${percentage}%`}}></div>
                      </div>
                      <div style={{textAlign: 'right', fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '4px'}}>
                        {percentage}% Achieved
                      </div>
                    </div>
                  );
                })}
              </div>

              <form className="goal-form" onSubmit={handleAddGoal}>
                <div className="form-group" style={{marginBottom: 0}}>
                  <input placeholder="Goal Title" required value={newGoal.title} onChange={e => setNewGoal({...newGoal, title: e.target.value})} />
                </div>
                <div className="form-group" style={{marginBottom: 0}}>
                  <input type="number" placeholder="Target ($)" required value={newGoal.targetAmount} onChange={e => setNewGoal({...newGoal, targetAmount: e.target.value})} />
                </div>
                <div className="form-group" style={{marginBottom: 0}}>
                  <input type="number" placeholder="Current ($)" value={newGoal.currentAmount} onChange={e => setNewGoal({...newGoal, currentAmount: e.target.value})} />
                </div>
                <button type="submit" className="btn-primary btn-small">Add</button>
              </form>
            </div>
          </div>

          {/* Right Column: Results & Charts */}
          <div className="card" style={{display: 'flex', flexDirection: 'column'}}>
            <h3><TrendingUp size={20} /> Analysis Result</h3>
            
            {!result ? (
              <div className="loading" style={{minHeight: '400px'}}>
                <span style={{opacity: 0.5}}>Submit your details to see your analysis</span>
              </div>
            ) : (
              <div style={{animation: 'fadeIn 0.5s ease-in-out'}}>
                <div className="score-display">
                  <div className={`score-circle ${getScoreClass(result.score)}`}>
                    <span className="score-value">{result.score}</span>
                  </div>
                  <div style={{fontSize: '1.1rem', fontWeight: 500, color: 'var(--text-secondary)'}}>
                    Financial Discipline Score
                  </div>
                </div>

                <div className="ai-suggestions">
                  <div style={{fontWeight: 600, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                    <CheckCircle size={18} color="var(--primary-color)" /> AI Advisor Suggestions
                  </div>
                  {result.aiSuggestions}
                </div>

                <div className="charts-grid">
                  <div className="chart-container">
                    <h4 style={{textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 500, marginTop: 0}}>Distribution</h4>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={getPieData()} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={5} dataKey="value">
                          {getPieData().map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <RechartsTooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff'}} itemStyle={{color: '#fff'}} />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-container">
                    <h4 style={{textAlign: 'center', color: 'var(--text-secondary)', fontWeight: 500, marginTop: 0}}>Overview</h4>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={getBarData()} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                        <XAxis dataKey="name" stroke="#cbd5e1" fontSize={12} />
                        <YAxis stroke="#cbd5e1" fontSize={12} />
                        <RechartsTooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff'}} />
                        <Legend />
                        <Bar dataKey="Income" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Savings" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {history.length > 1 && (
                  <div style={{marginTop: '3rem'}}>
                    <h3 style={{fontSize: '1.2rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
                      <Activity size={20} /> Score History Trend
                    </h3>
                    <div className="chart-container" style={{height: '250px'}}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={getHistoryData()} margin={{ top: 20, right: 30, left: 0, bottom: 5 }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" />
                          <XAxis dataKey="name" stroke="#cbd5e1" fontSize={12} />
                          <YAxis stroke="#cbd5e1" fontSize={12} domain={[0, 100]} />
                          <RechartsTooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px', color: '#fff'}} />
                          <Line type="monotone" dataKey="Score" stroke="#3b82f6" strokeWidth={3} activeDot={{ r: 8 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
