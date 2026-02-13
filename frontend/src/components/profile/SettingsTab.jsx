import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield,
  Key,
  Bell,
  Monitor,
  Trash2,
  Download,
  LogOut,
  Save,
  Loader2,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Lock,
  Globe,
  Sun,
  Moon,
  Smartphone,
  AlertTriangle,
  Clock,
} from 'lucide-react'
import { authFetch, getApiUrl } from '../../services/api'
import useAuthStore from '../../stores/authStore'

// Reusable Toggle Switch
function Toggle({ enabled, onChange, disabled = false }) {
  return (
    <button
      type="button"
      onClick={() => !disabled && onChange(!enabled)}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
        disabled
          ? 'bg-sage-200 cursor-not-allowed opacity-50'
          : enabled
            ? 'bg-sage-500'
            : 'bg-sage-300'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform shadow-sm ${
          enabled ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  )
}

// Delete Account Confirmation Modal
function DeleteAccountModal({ isOpen, onClose, onConfirm }) {
  const [confirmText, setConfirmText] = useState('')

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-100 rounded-full">
            <AlertTriangle className="w-6 h-6 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-sage-900">Delete Account</h3>
        </div>

        <p className="text-sage-700 mb-2">
          This action is <span className="font-semibold text-red-600">permanent and cannot be undone</span>.
          All your data will be deleted, including:
        </p>
        <ul className="text-sm text-sage-600 mb-4 ml-4 space-y-1 list-disc">
          <li>Health profile and goals</li>
          <li>Nutrition targets and meal history</li>
          <li>Dietary preferences</li>
          <li>All account information</li>
        </ul>

        <p className="text-sm text-sage-700 mb-3">
          Type <span className="font-mono font-semibold text-red-600">DELETE</span> to confirm:
        </p>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="Type DELETE"
          className="w-full px-3 py-2 border border-sage-300 rounded-lg text-sm focus:border-red-500 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-opacity-50 mb-4"
        />

        <div className="flex gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2.5 bg-sage-100 hover:bg-sage-200 text-sage-700 font-medium rounded-lg transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm()
              onClose()
            }}
            disabled={confirmText !== 'DELETE'}
            className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed text-white font-medium rounded-lg transition-colors"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  )
}

function SettingsTab() {
  const navigate = useNavigate()
  const { clearAuth } = useAuthStore()

  // Account
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ current: '', new: '', confirm: '' })
  const [showPasswords, setShowPasswords] = useState({ current: false, new: false, confirm: false })

  // App Preferences
  const [units, setUnits] = useState('metric')
  const [language, setLanguage] = useState('en')
  const [theme, setTheme] = useState('light')
  const [defaultView, setDefaultView] = useState('daily')

  // Notifications
  const [notifications, setNotifications] = useState({
    mealReminders: true,
    waterReminders: false,
    weeklyReports: true,
    recipeSuggestions: false,
    shoppingReminders: false,
  })
  const [reminderTimes, setReminderTimes] = useState({
    breakfast: '08:00',
    lunch: '12:30',
    dinner: '19:00',
  })

  // UI state
  const [isLoading, setIsLoading] = useState(true)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showSaved, setShowSaved] = useState(false)

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async () => {
      try {
        const response = await authFetch(getApiUrl('/api/v1/settings'))
        if (response.ok) {
          const data = await response.json()
          setUnits(data.units || 'metric')
          setLanguage(data.language || 'en')
          setTheme(data.theme || 'light')
          setDefaultView(data.default_view || 'daily')
          setNotifications({
            mealReminders: data.meal_reminders ?? true,
            waterReminders: data.water_reminders ?? false,
            weeklyReports: data.weekly_reports ?? true,
            recipeSuggestions: data.recipe_suggestions ?? false,
            shoppingReminders: data.shopping_reminders ?? false,
          })
          setReminderTimes({
            breakfast: data.breakfast_reminder_time || '08:00',
            lunch: data.lunch_reminder_time || '12:30',
            dinner: data.dinner_reminder_time || '19:00',
          })
        }
      } catch (error) {
        console.error('Error loading settings:', error)
      }
      setIsLoading(false)
    }
    loadSettings()
  }, [])

  const handleSave = async () => {
    setIsSaving(true)

    const requestBody = {
      units,
      language,
      theme,
      default_view: defaultView,
      meal_reminders: notifications.mealReminders,
      water_reminders: notifications.waterReminders,
      weekly_reports: notifications.weeklyReports,
      recipe_suggestions: notifications.recipeSuggestions,
      shopping_reminders: notifications.shoppingReminders,
      breakfast_reminder_time: reminderTimes.breakfast,
      lunch_reminder_time: reminderTimes.lunch,
      dinner_reminder_time: reminderTimes.dinner,
    }

    try {
      const response = await authFetch(getApiUrl('/api/v1/settings'), {
        method: 'PUT',
        body: JSON.stringify(requestBody),
      })
      if (!response.ok) {
        console.error('Error saving settings:', await response.json())
      }
    } catch (error) {
      console.error('Error saving settings:', error)
    }

    setIsSaving(false)
    setShowSaved(true)
    setTimeout(() => setShowSaved(false), 2000)
  }

  const handleLogout = () => {
    clearAuth()
    navigate('/')
  }

  const handleDeleteAccount = () => {
    console.log('Account deletion requested')
    // TODO: Call API to delete account
    clearAuth()
    navigate('/')
  }

  // Password change state
  const [passwordError, setPasswordError] = useState('')
  const [isChangingPassword, setIsChangingPassword] = useState(false)

  const handleChangePassword = async () => {
    setPasswordError('')

    if (passwordForm.new !== passwordForm.confirm) {
      setPasswordError('Passwords do not match')
      return
    }
    if (passwordForm.new.length < 8) {
      setPasswordError('Password must be at least 8 characters')
      return
    }
    if (!/[A-Z]/.test(passwordForm.new)) {
      setPasswordError('Password must contain at least one uppercase letter')
      return
    }
    if (!/[!@#$%^&*(),.?":{}|<>]/.test(passwordForm.new)) {
      setPasswordError('Password must contain at least one special character')
      return
    }

    setIsChangingPassword(true)

    try {
      const response = await authFetch(getApiUrl('/api/v1/auth/change-password'), {
        method: 'POST',
        body: JSON.stringify({
          current_password: passwordForm.current,
          password: passwordForm.new,
        }),
      })

      if (response.ok) {
        // Password changed — log out and redirect to login
        clearAuth()
        navigate('/login/email', { state: { message: 'Password changed successfully. Please log in with your new password.' } })
      } else {
        const data = await response.json()
        setPasswordError(data.detail || 'Failed to change password')
      }
    } catch (error) {
      setPasswordError('An error occurred. Please try again.')
    }

    setIsChangingPassword(false)
  }

  const toggleNotification = (key) => {
    setNotifications(prev => ({ ...prev, [key]: !prev[key] }))
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-sage-500 animate-spin" />
        <span className="ml-3 text-sage-600">Loading settings...</span>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Account Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-sage-600" />
          Account
        </h3>

        <div className="space-y-4">
          {/* Change Password */}
          <div className="bg-white border border-sage-200 rounded-xl overflow-hidden">
            <button
              onClick={() => setIsChangePasswordOpen(!isChangePasswordOpen)}
              className="w-full flex items-center justify-between p-4 hover:bg-sage-50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-sage-500" />
                <span className="font-medium text-sage-900">Change Password</span>
              </div>
              {isChangePasswordOpen
                ? <ChevronUp className="w-5 h-5 text-sage-400" />
                : <ChevronDown className="w-5 h-5 text-sage-400" />
              }
            </button>

            {isChangePasswordOpen && (
              <div className="px-4 pb-4 space-y-3 border-t border-sage-100 pt-4">
                {[
                  { key: 'current', label: 'Current Password', placeholder: 'Enter current password' },
                  { key: 'new', label: 'New Password', placeholder: 'Enter new password' },
                  { key: 'confirm', label: 'Confirm New Password', placeholder: 'Confirm new password' },
                ].map(field => (
                  <div key={field.key}>
                    <label className="block text-sm font-medium text-sage-700 mb-1">{field.label}</label>
                    <div className="relative">
                      <input
                        type={showPasswords[field.key] ? 'text' : 'password'}
                        value={passwordForm[field.key]}
                        onChange={(e) => setPasswordForm(prev => ({ ...prev, [field.key]: e.target.value }))}
                        placeholder={field.placeholder}
                        className="w-full px-3 py-2.5 pr-10 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPasswords(prev => ({ ...prev, [field.key]: !prev[field.key] }))}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-sage-400 hover:text-sage-600"
                      >
                        {showPasswords[field.key]
                          ? <EyeOff className="w-4 h-4" />
                          : <Eye className="w-4 h-4" />
                        }
                      </button>
                    </div>
                  </div>
                ))}
                {passwordError && (
                  <p className="text-sm text-red-600 flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4" />
                    {passwordError}
                  </p>
                )}
                <button
                  onClick={handleChangePassword}
                  disabled={!passwordForm.current || !passwordForm.new || !passwordForm.confirm || isChangingPassword}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-sage-500 hover:bg-sage-600 disabled:bg-sage-300 disabled:cursor-not-allowed text-white text-sm font-medium rounded-lg transition-colors"
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Updating...
                    </>
                  ) : (
                    'Update Password'
                  )}
                </button>
              </div>
            )}
          </div>

          {/* Connected Accounts */}
          <div className="bg-white border border-sage-200 rounded-xl p-4">
            <h4 className="text-sm font-medium text-sage-700 mb-3">Connected Accounts</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-red-500">G</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-sage-900">Google</p>
                    <p className="text-xs text-sage-500">Not connected</p>
                  </div>
                </div>
                <button className="px-3 py-1.5 text-sm font-medium text-sage-600 border border-sage-300 rounded-lg hover:bg-sage-50 transition-colors">
                  Connect
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-sage-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-sage-700">A</span>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-sage-900">Apple</p>
                    <p className="text-xs text-sage-500">Not connected</p>
                  </div>
                </div>
                <button className="px-3 py-1.5 text-sm font-medium text-sage-600 border border-sage-300 rounded-lg hover:bg-sage-50 transition-colors">
                  Connect
                </button>
              </div>
            </div>
          </div>

          {/* Two-Factor Authentication */}
          <div className="bg-white border border-sage-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="w-5 h-5 text-sage-500" />
                <div>
                  <p className="text-sm font-medium text-sage-900">Two-Factor Authentication</p>
                  <p className="text-xs text-sage-500">Coming soon</p>
                </div>
              </div>
              <Toggle enabled={false} onChange={() => {}} disabled={true} />
            </div>
          </div>
        </div>
      </section>

      {/* App Preferences Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Monitor className="w-5 h-5 text-sage-600" />
          App Preferences
        </h3>

        <div className="bg-white border border-sage-200 rounded-xl p-6 space-y-6">
          {/* Units */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2">Units</label>
            <div className="flex gap-3">
              {[
                { id: 'metric', label: 'Metric (kg, cm)' },
                { id: 'imperial', label: 'Imperial (lbs, ft)' },
              ].map(option => (
                <button
                  key={option.id}
                  onClick={() => setUnits(option.id)}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    units === option.id
                      ? 'bg-sage-500 text-white'
                      : 'bg-sage-100 text-sage-700 hover:bg-sage-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2 flex items-center gap-1.5">
              <Globe className="w-4 h-4 text-sage-500" />
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50 text-sm text-sage-900 bg-white"
            >
              <option value="en">English</option>
              <option value="de">Deutsch</option>
              <option value="fr">Fran&#231;ais</option>
              <option value="es">Espa&#241;ol</option>
            </select>
          </div>

          {/* Theme */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2">Theme</label>
            <div className="flex gap-3">
              {[
                { id: 'light', label: 'Light', icon: Sun },
                { id: 'dark', label: 'Dark', icon: Moon },
                { id: 'auto', label: 'Auto', icon: Smartphone },
              ].map(option => {
                const Icon = option.icon
                return (
                  <button
                    key={option.id}
                    onClick={() => setTheme(option.id)}
                    className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      theme === option.id
                        ? 'bg-sage-500 text-white'
                        : 'bg-sage-100 text-sage-700 hover:bg-sage-200'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {option.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Default View */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2">Default View</label>
            <div className="flex gap-3">
              {[
                { id: 'daily', label: 'Daily' },
                { id: 'weekly', label: 'Weekly' },
              ].map(option => (
                <button
                  key={option.id}
                  onClick={() => setDefaultView(option.id)}
                  className={`flex-1 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    defaultView === option.id
                      ? 'bg-sage-500 text-white'
                      : 'bg-sage-100 text-sage-700 hover:bg-sage-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Notifications Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Bell className="w-5 h-5 text-sage-600" />
          Notifications
        </h3>

        <div className="bg-white border border-sage-200 rounded-xl divide-y divide-sage-100">
          {[
            { key: 'mealReminders', label: 'Meal Reminders', description: 'Get reminded when it\'s time to eat' },
            { key: 'waterReminders', label: 'Water Intake Reminders', description: 'Stay hydrated throughout the day' },
            { key: 'weeklyReports', label: 'Weekly Progress Reports', description: 'Summary of your nutrition week' },
            { key: 'recipeSuggestions', label: 'Recipe Suggestions', description: 'Get meal ideas based on your goals' },
            { key: 'shoppingReminders', label: 'Shopping List Reminders', description: 'Remind when supplies are low' },
          ].map(item => (
            <div key={item.key} className="flex items-center justify-between p-4">
              <div>
                <p className="text-sm font-medium text-sage-900">{item.label}</p>
                <p className="text-xs text-sage-500">{item.description}</p>
              </div>
              <Toggle
                enabled={notifications[item.key]}
                onChange={() => toggleNotification(item.key)}
              />
            </div>
          ))}
        </div>

        {/* Meal Reminder Times */}
        {notifications.mealReminders && (
          <div className="mt-4 bg-white border border-sage-200 rounded-xl p-4">
            <h4 className="text-sm font-medium text-sage-700 mb-3 flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-sage-500" />
              Reminder Times
            </h4>
            <div className="grid grid-cols-3 gap-4">
              {[
                { key: 'breakfast', label: 'Breakfast' },
                { key: 'lunch', label: 'Lunch' },
                { key: 'dinner', label: 'Dinner' },
              ].map(meal => (
                <div key={meal.key}>
                  <label className="block text-xs text-sage-500 mb-1">{meal.label}</label>
                  <input
                    type="time"
                    value={reminderTimes[meal.key]}
                    onChange={(e) => setReminderTimes(prev => ({ ...prev, [meal.key]: e.target.value }))}
                    className="w-full px-3 py-2 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50 text-sm"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Privacy & Data Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Shield className="w-5 h-5 text-sage-600" />
          Privacy & Data
        </h3>

        <div className="space-y-4">
          <div className="bg-white border border-sage-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Download className="w-5 h-5 text-sage-500" />
                <div>
                  <p className="text-sm font-medium text-sage-900">Export My Data</p>
                  <p className="text-xs text-sage-500">Download all your data as a JSON file</p>
                </div>
              </div>
              <button className="px-4 py-2 text-sm font-medium text-sage-600 border border-sage-300 rounded-lg hover:bg-sage-50 transition-colors">
                Export
              </button>
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Trash2 className="w-5 h-5 text-red-500" />
                <div>
                  <p className="text-sm font-medium text-red-900">Delete Account</p>
                  <p className="text-xs text-red-600">Permanently delete your account and all data</p>
                </div>
              </div>
              <button
                onClick={() => setShowDeleteModal(true)}
                className="px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
              >
                Delete
              </button>
            </div>
          </div>

          <div className="flex gap-4 px-1">
            <a href="#" className="text-sm text-sage-500 hover:text-sage-700 underline">Privacy Policy</a>
            <a href="#" className="text-sm text-sage-500 hover:text-sage-700 underline">Terms of Service</a>
          </div>
        </div>
      </section>

      {/* Action Buttons */}
      <div className="flex items-center justify-between pt-4 border-t border-sage-200">
        <div className="flex items-center gap-4">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-sage-500 hover:bg-sage-600 disabled:bg-sage-300 text-white font-medium rounded-lg transition-colors"
          >
            {isSaving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Settings
              </>
            )}
          </button>

          {showSaved && (
            <span className="inline-flex items-center gap-1.5 text-green-600 font-medium">
              <Check className="w-4 h-4" />
              Saved!
            </span>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-2 px-6 py-2.5 border border-sage-300 text-sage-700 hover:bg-sage-50 font-medium rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Log Out
        </button>
      </div>

      {/* Delete Account Modal */}
      <DeleteAccountModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDeleteAccount}
      />
    </div>
  )
}

export default SettingsTab
