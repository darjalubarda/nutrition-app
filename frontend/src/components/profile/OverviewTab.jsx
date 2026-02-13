import { useState, useEffect } from 'react'
import {
  Check,
  Edit2,
  Scale,
  Target,
  Ruler,
  Activity,
  Flame,
  Zap,
  Loader2,
  X,
  Save,
  MapPin,
  Calendar,
  User,
} from 'lucide-react'
import { authFetch, getApiUrl } from '../../services/api'

// Get initials from name and surname
function getInitials(name, surname) {
  const first = name ? name[0] : ''
  const last = surname ? surname[0] : ''
  if (!first && !last) return '?'
  return (first + last).toUpperCase()
}

// Get full name from name and surname
function getFullName(name, surname) {
  if (!name && !surname) return null
  return [name, surname].filter(Boolean).join(' ')
}

// Get BMI category
function getBMICategory(bmi) {
  if (!bmi) return null
  const bmiNum = parseFloat(bmi)
  if (bmiNum < 18.5) return { label: 'Underweight', color: 'text-yellow-600', bg: 'bg-yellow-100' }
  if (bmiNum < 25) return { label: 'Healthy', color: 'text-green-600', bg: 'bg-green-100' }
  if (bmiNum < 30) return { label: 'Overweight', color: 'text-orange-600', bg: 'bg-orange-100' }
  return { label: 'Obese', color: 'text-red-600', bg: 'bg-red-100' }
}

// Activity level labels
const activityLabels = {
  sedentary: 'Sedentary',
  lightly_active: 'Lightly active',
  moderately_active: 'Moderately active',
  very_active: 'Very active',
  athlete: 'Athlete',
}

// Fitness goal labels
const fitnessGoalLabels = {
  lose_weight: 'Lose weight',
  maintain_weight: 'Maintain weight',
  gain_muscle: 'Gain muscle',
  improve_health: 'Improve health',
}

function OverviewTab() {
  const [user, setUser] = useState(null)
  const [healthProfile, setHealthProfile] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [editForm, setEditForm] = useState({
    name: '',
    surname: '',
    date_of_birth: '',
    city: '',
    gender: '',
  })
  const [isSaving, setIsSaving] = useState(false)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    setIsLoading(true)
    const token = localStorage.getItem('access_token')

    if (!token) {
      setIsLoading(false)
      return
    }

    try {
      // Load user info
      const userResponse = await authFetch(getApiUrl('/api/v1/auth/me'))
      if (userResponse.ok) {
        const userData = await userResponse.json()
        setUser(userData)
        setEditForm({
          name: userData.name || '',
          surname: userData.surname || '',
          date_of_birth: userData.date_of_birth || '',
          city: userData.city || '',
          gender: userData.gender || '',
        })
      }
    } catch (error) {
      console.error('Error loading user:', error)
    }

    try {
      // Load health profile
      const healthResponse = await authFetch(getApiUrl('/api/v1/profile/health'))
      if (healthResponse.ok) {
        const healthData = await healthResponse.json()
        setHealthProfile(healthData)
      }
    } catch (error) {
      console.error('Error loading health profile:', error)
    }

    setIsLoading(false)
  }

  const handleOpenEditModal = () => {
    setEditForm({
      name: user?.name || '',
      surname: user?.surname || '',
      date_of_birth: user?.date_of_birth || '',
      city: user?.city || '',
      gender: user?.gender || '',
    })
    setIsEditModalOpen(true)
  }

  const handleSaveProfile = async () => {
    setIsSaving(true)

    try {
      const response = await authFetch(getApiUrl('/api/v1/auth/me'), {
        method: 'PUT',
        body: JSON.stringify({
          name: editForm.name || null,
          surname: editForm.surname || null,
          date_of_birth: editForm.date_of_birth || null,
          city: editForm.city || null,
          gender: editForm.gender || null,
        }),
      })

      if (response.ok) {
        const updatedUser = await response.json()
        setUser(updatedUser)
        setIsEditModalOpen(false)
      } else {
        console.error('Failed to save profile')
      }
    } catch (error) {
      console.error('Error saving profile:', error)
    } finally {
      setIsSaving(false)
    }
  }

  const bmi = healthProfile?.bmi
  const bmiCategory = getBMICategory(bmi)
  const fullName = getFullName(user?.name, user?.surname)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-sage-500 animate-spin" />
        <span className="ml-3 text-sage-600">Loading profile...</span>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Profile Card */}
      <div className="bg-sage-50 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row items-center gap-4">
          {/* Initials Avatar */}
          <div className="relative">
            <div className="w-24 h-24 rounded-full bg-sage-200 flex items-center justify-center">
              <span className="text-3xl font-bold text-sage-700">
                {getInitials(user?.name, user?.surname)}
              </span>
            </div>
          </div>

          {/* User Info */}
          <div className="flex-1 text-center sm:text-left">
            {/* Name */}
            <h2 className="text-xl font-bold text-sage-900">
              {fullName || 'Your Name'}
            </h2>

            {/* Email with verified badge */}
            <div className="flex items-center gap-2 justify-center sm:justify-start mt-1">
              <span className="text-sage-600">{user?.email || 'your@email.com'}</span>
              {user?.is_email_verified && (
                <span className="inline-flex items-center gap-1 text-xs text-green-600 bg-green-100 px-2 py-0.5 rounded-full">
                  <Check className="w-3 h-3" />
                  Verified
                </span>
              )}
            </div>

            {/* Additional user info */}
            <div className="flex flex-wrap items-center gap-3 justify-center sm:justify-start mt-2 text-sm text-sage-500">
              {user?.city && (
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" />
                  {user.city}
                </span>
              )}
              {user?.date_of_birth && (
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(user.date_of_birth).toLocaleDateString()}
                </span>
              )}
            </div>

            {/* Edit Profile Button */}
            <button
              onClick={handleOpenEditModal}
              className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-sage-500 hover:bg-sage-600 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Edit2 className="w-4 h-4" />
              Edit Profile
            </button>
          </div>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={Scale}
          label="Current Weight"
          value={healthProfile?.current_weight ? `${healthProfile.current_weight} ${healthProfile.weight_unit}` : '--'}
          color="blue"
          isEmpty={!healthProfile?.current_weight}
        />
        <StatCard
          icon={Target}
          label="Target Weight"
          value={healthProfile?.target_weight ? `${healthProfile.target_weight} ${healthProfile.weight_unit}` : '--'}
          color="green"
          isEmpty={!healthProfile?.target_weight}
        />
        <StatCard
          icon={Ruler}
          label="Height"
          value={healthProfile?.height ? `${healthProfile.height} ${healthProfile.height_unit}` : '--'}
          color="purple"
          isEmpty={!healthProfile?.height}
        />
        <div className="bg-white rounded-xl border border-sage-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Activity className="w-5 h-5 text-orange-600" />
            </div>
            <span className="text-sm text-sage-600">BMI</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-sage-900">{bmi || '--'}</span>
            {bmiCategory && (
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${bmiCategory.bg} ${bmiCategory.color}`}>
                {bmiCategory.label}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Goals Summary */}
      <div className="bg-white rounded-xl border border-sage-200 p-6">
        <h3 className="text-lg font-semibold text-sage-900 mb-4">Goals Summary</h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sage-100 rounded-lg">
              <Target className="w-5 h-5 text-sage-600" />
            </div>
            <div>
              <p className="text-xs text-sage-500">Fitness Goals</p>
              <p className="font-medium text-sage-900">
                {healthProfile?.fitness_goals && healthProfile.fitness_goals.length > 0
                  ? healthProfile.fitness_goals.map(g => fitnessGoalLabels[g] || g).join(', ')
                  : 'Not set'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sage-100 rounded-lg">
              <Zap className="w-5 h-5 text-sage-600" />
            </div>
            <div>
              <p className="text-xs text-sage-500">Activity Level</p>
              <p className="font-medium text-sage-900">
                {healthProfile?.activity_level ? activityLabels[healthProfile.activity_level] : 'Not set'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="p-2 bg-sage-100 rounded-lg">
              <Flame className="w-5 h-5 text-sage-600" />
            </div>
            <div>
              <p className="text-xs text-sage-500">Daily Calorie Target</p>
              <p className="font-medium text-sage-900">-- kcal</p>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl border border-sage-200 p-6">
        <h3 className="text-lg font-semibold text-sage-900 mb-4">Recent Activity</h3>
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 flex items-center gap-3 p-3 bg-sage-50 rounded-lg">
            <div className="p-2 bg-white rounded-lg">
              <Activity className="w-5 h-5 text-sage-600" />
            </div>
            <div>
              <p className="text-xs text-sage-500">Last logged meal</p>
              <p className="font-medium text-sage-900">No meals logged yet</p>
            </div>
          </div>
          <div className="flex-1 flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
            <div className="p-2 bg-white rounded-lg">
              <Flame className="w-5 h-5 text-orange-500" />
            </div>
            <div>
              <p className="text-xs text-sage-500">Current streak</p>
              <p className="font-medium text-sage-900">0 days</p>
            </div>
          </div>
        </div>
      </div>

      {/* Edit Profile Modal */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/50"
            onClick={() => setIsEditModalOpen(false)}
          />

          {/* Modal */}
          <div className="relative bg-white rounded-xl shadow-xl max-w-md w-full mx-4 p-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-sage-900">Edit Profile</h3>
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="p-1 text-sage-500 hover:text-sage-700 hover:bg-sage-100 rounded"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1">
                  First Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sage-400" />
                  <input
                    type="text"
                    value={editForm.name}
                    onChange={(e) => setEditForm(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                    placeholder="Enter your first name"
                  />
                </div>
              </div>

              {/* Surname */}
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1">
                  Last Name
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sage-400" />
                  <input
                    type="text"
                    value={editForm.surname}
                    onChange={(e) => setEditForm(prev => ({ ...prev, surname: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                    placeholder="Enter your last name"
                  />
                </div>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1">
                  Date of Birth
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sage-400" />
                  <input
                    type="date"
                    value={editForm.date_of_birth}
                    onChange={(e) => setEditForm(prev => ({ ...prev, date_of_birth: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                  />
                </div>
              </div>

              {/* City */}
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-1">
                  City
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sage-400" />
                  <input
                    type="text"
                    value={editForm.city}
                    onChange={(e) => setEditForm(prev => ({ ...prev, city: e.target.value }))}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                    placeholder="Enter your city"
                  />
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-2">
                  Gender
                </label>
                <div className="flex gap-4">
                  <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    editForm.gender === 'male'
                      ? 'border-sage-500 bg-sage-50'
                      : 'border-sage-200 hover:border-sage-300'
                  }`}>
                    <input
                      type="radio"
                      name="gender"
                      value="male"
                      checked={editForm.gender === 'male'}
                      onChange={(e) => setEditForm(prev => ({ ...prev, gender: e.target.value }))}
                      className="sr-only"
                    />
                    <span className={`font-medium ${editForm.gender === 'male' ? 'text-sage-700' : 'text-sage-600'}`}>
                      Male
                    </span>
                    {editForm.gender === 'male' && <Check className="w-4 h-4 text-sage-600" />}
                  </label>
                  <label className={`flex-1 flex items-center justify-center gap-2 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                    editForm.gender === 'female'
                      ? 'border-sage-500 bg-sage-50'
                      : 'border-sage-200 hover:border-sage-300'
                  }`}>
                    <input
                      type="radio"
                      name="gender"
                      value="female"
                      checked={editForm.gender === 'female'}
                      onChange={(e) => setEditForm(prev => ({ ...prev, gender: e.target.value }))}
                      className="sr-only"
                    />
                    <span className={`font-medium ${editForm.gender === 'female' ? 'text-sage-700' : 'text-sage-600'}`}>
                      Female
                    </span>
                    {editForm.gender === 'female' && <Check className="w-4 h-4 text-sage-600" />}
                  </label>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setIsEditModalOpen(false)}
                className="flex-1 px-4 py-2.5 border border-sage-300 text-sage-700 font-medium rounded-lg hover:bg-sage-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-sage-500 hover:bg-sage-600 disabled:bg-sage-300 text-white font-medium rounded-lg transition-colors"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function StatCard({ icon: Icon, label, value, color, isEmpty }) {
  const colorClasses = {
    blue: 'bg-blue-100 text-blue-600',
    green: 'bg-green-100 text-green-600',
    purple: 'bg-purple-100 text-purple-600',
    orange: 'bg-orange-100 text-orange-600',
  }

  return (
    <div className={`bg-white rounded-xl border p-4 ${isEmpty ? 'border-dashed border-sage-300' : 'border-sage-200'}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
          <Icon className="w-5 h-5" />
        </div>
        <span className="text-sm text-sage-600">{label}</span>
      </div>
      <span className={`text-2xl font-bold ${isEmpty ? 'text-sage-400' : 'text-sage-900'}`}>{value}</span>
    </div>
  )
}

export default OverviewTab
