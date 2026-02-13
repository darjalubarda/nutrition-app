import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Heart,
  Utensils,
  Target,
  TrendingUp,
  Settings,
  ArrowLeft,
} from 'lucide-react'
import OverviewTab from '../components/profile/OverviewTab'
import HealthGoalsTab from '../components/profile/HealthGoalsTab'
import DietaryTab from '../components/profile/DietaryTab'
import NutritionTargetsTab from '../components/profile/NutritionTargetsTab'
import SettingsTab from '../components/profile/SettingsTab'

const tabs = [
  { id: 'overview', label: 'Overview', icon: User },
  { id: 'health', label: 'Health & Goals', icon: Heart },
  { id: 'dietary', label: 'Dietary', icon: Utensils },
  { id: 'nutrition', label: 'Nutrition Targets', icon: Target },
  { id: 'progress', label: 'Progress', icon: TrendingUp },
  { id: 'settings', label: 'Settings', icon: Settings },
]

function ProfilePage() {
  const [activeTab, setActiveTab] = useState('overview')

  return (
    <div className="min-h-screen bg-sage-50">
      {/* Header */}
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 sm:py-6">
          <div className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="p-2 -ml-2 text-sage-600 hover:text-sage-800 hover:bg-sage-100 rounded-lg transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h1 className="text-2xl sm:text-3xl font-bold text-sage-900">
              My Profile
            </h1>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-white border-b border-sage-200 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="flex overflow-x-auto scrollbar-hide -mb-px">
            {tabs.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-4 border-b-2 font-medium text-sm whitespace-nowrap transition-colors ${
                    isActive
                      ? 'border-sage-500 text-sage-700'
                      : 'border-transparent text-sage-500 hover:text-sage-700 hover:border-sage-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="hidden sm:inline">{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </nav>

      {/* Tab Content */}
      <main className="max-w-4xl mx-auto px-4 py-6 sm:py-8">
        <div className="bg-white rounded-2xl shadow-lg p-6 sm:p-8">
          {activeTab === 'overview' && <OverviewTab />}
          {activeTab === 'health' && <HealthGoalsTab />}
          {activeTab === 'dietary' && <DietaryTab />}
          {activeTab === 'nutrition' && <NutritionTargetsTab />}
          {activeTab === 'progress' && <ProgressTab />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>
      </main>
    </div>
  )
}

function ProgressTab() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-6 h-6 text-sage-600" />
        <h2 className="text-xl font-semibold text-sage-900">Progress</h2>
      </div>
      <p className="text-sage-600">
        Track your progress over time with charts and statistics.
      </p>
      <div className="bg-sage-50 rounded-lg p-4 text-center text-sage-500">
        Coming soon...
      </div>
    </div>
  )
}

export default ProfilePage
