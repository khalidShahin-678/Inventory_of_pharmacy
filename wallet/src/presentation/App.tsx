import { useState } from 'react'
import type { TxType } from '../domain/types'
import { useWallet } from './store'
import Home from './screens/Home'
import Stats from './screens/Stats'
import Categories from './screens/Categories'
import AddSheet from './components/AddSheet'
import { Icon } from './components/Icon'

type Tab = 'home' | 'stats' | 'categories'

const TABS: { id: Tab; label: string; icon: 'wallet' | 'chart' | 'tag' }[] = [
  { id: 'home', label: 'الرئيسية', icon: 'wallet' },
  { id: 'stats', label: 'الإحصاءات', icon: 'chart' },
  { id: 'categories', label: 'التصنيفات', icon: 'tag' },
]

export default function App() {
  const wallet = useWallet()
  const [tab, setTab] = useState<Tab>('home')
  const [sheet, setSheet] = useState<TxType | null>(null)

  return (
    <div className="app">
      <main className="content">
        {tab === 'home' && (
          <Home
            balance={wallet.balance}
            totals={wallet.totals}
            transactions={wallet.transactions}
            categoryById={wallet.categoryById}
            onAdd={(type) => setSheet(type)}
            onDelete={wallet.remove}
            today={wallet.today}
          />
        )}
        {tab === 'stats' && (
          <Stats
            transactions={wallet.transactions}
            categories={wallet.categories}
            categoryById={wallet.categoryById}
          />
        )}
        {tab === 'categories' && (
          <Categories
            categories={wallet.categories}
            transactions={wallet.transactions}
            onAdd={wallet.addCategory}
            onRemove={wallet.removeCategory}
          />
        )}
      </main>

      <nav className="tab-bar">
        {TABS.map((item) => (
          <button
            key={item.id}
            className={tab === item.id ? 'tab active' : 'tab'}
            onClick={() => setTab(item.id)}
          >
            <Icon name={item.icon} size={22} />
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      {sheet && (
        <AddSheet
          categories={wallet.categories}
          initialType={sheet}
          onClose={() => setSheet(null)}
          onSave={wallet.add}
        />
      )}
    </div>
  )
}
