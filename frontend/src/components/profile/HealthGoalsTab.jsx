import { useState, useEffect } from 'react'
import {
  Scale,
  Target,
  Activity,
  Save,
  X,
  Check,
  AlertCircle,
  Loader2,
  ChevronDown,
  ChevronUp,
  Ruler,
  Calculator,
  Info,
} from 'lucide-react'
import { authFetch, getApiUrl } from '../../services/api'

const fitnessGoals = [
  { id: 'lose_weight', label: 'Lose weight', description: 'Calorie deficit of ~300-500 kcal/day' },
  { id: 'maintain_weight', label: 'Maintain weight', description: 'Balance calories in and out' },
  { id: 'gain_muscle', label: 'Gain muscle', description: 'Calorie surplus with strength training' },
  { id: 'improve_health', label: 'Improve overall health', description: 'Focus on balanced nutrition' },
]

const activityLevels = [
  { id: 'sedentary', label: 'Sedentary', description: 'Little or no exercise' },
  { id: 'lightly_active', label: 'Lightly active', description: 'Exercise 1-3 days/week' },
  { id: 'moderately_active', label: 'Moderately active', description: 'Exercise 3-5 days/week' },
  { id: 'very_active', label: 'Very active', description: 'Exercise 6-7 days/week' },
  { id: 'athlete', label: 'Athlete', description: 'Intense daily training' },
]

// Calculate BMI locally
function calculateBMI(weight, height, weightUnit, heightUnit) {
  const w = parseFloat(weight)
  const h = parseFloat(height)
  if (!w || !h || isNaN(w) || isNaN(h)) return null
  let weightKg = weightUnit === 'lbs' ? w * 0.453592 : w
  let heightM = heightUnit === 'cm' ? h / 100 : h * 0.3048
  if (heightM <= 0 || weightKg <= 0) return null
  return (weightKg / (heightM * heightM)).toFixed(1)
}

// Get BMI category
function getBMICategory(bmi) {
  if (!bmi) return null
  const bmiNum = parseFloat(bmi)
  if (bmiNum < 18.5) return { label: 'Underweight', color: 'text-yellow-600', bg: 'bg-yellow-100' }
  if (bmiNum < 25) return { label: 'Normal', color: 'text-green-600', bg: 'bg-green-100' }
  if (bmiNum < 30) return { label: 'Overweight', color: 'text-orange-600', bg: 'bg-orange-100' }
  return { label: 'Obese', color: 'text-red-600', bg: 'bg-red-100' }
}

// Calculate body fat using Navy method
// Men: 86.010 × log10(waist - neck) - 70.041 × log10(height) + 36.76
// Women: 163.205 × log10(waist + hip - neck) - 97.684 × log10(height) - 78.387
function calculateNavyBodyFat(waist, hip, neck, height, gender) {
  if (!waist || !neck || !height) return null
  if (gender === 'female' && !hip) return null

  const waistCm = waist
  const neckCm = neck
  const heightCm = height
  const hipCm = hip || 0

  if (gender === 'female') {
    const bf = 163.205 * Math.log10(waistCm + hipCm - neckCm) - 97.684 * Math.log10(heightCm) - 78.387
    return Math.max(1, Math.min(70, Math.round(bf * 10) / 10))
  } else {
    const bf = 86.010 * Math.log10(waistCm - neckCm) - 70.041 * Math.log10(heightCm) + 36.76
    return Math.max(1, Math.min(70, Math.round(bf * 10) / 10))
  }
}

// Calculate lean body mass
function calculateLeanBodyMass(weight, bodyFatPercent, weightUnit) {
  const w = parseFloat(weight)
  const bf = parseFloat(bodyFatPercent)
  if (!w || !bf || isNaN(w) || isNaN(bf)) return null
  const weightKg = weightUnit === 'lbs' ? w * 0.453592 : w
  return Math.round(weightKg * (1 - bf / 100) * 10) / 10
}

// Get body fat category
function getBodyFatCategory(bodyFat, gender) {
  if (!bodyFat) return null
  if (gender === 'female') {
    if (bodyFat < 14) return { label: 'Essential', color: 'text-blue-600', bg: 'bg-blue-100' }
    if (bodyFat < 21) return { label: 'Athletic', color: 'text-green-600', bg: 'bg-green-100' }
    if (bodyFat < 25) return { label: 'Fitness', color: 'text-green-600', bg: 'bg-green-100' }
    if (bodyFat < 32) return { label: 'Average', color: 'text-yellow-600', bg: 'bg-yellow-100' }
    return { label: 'Obese', color: 'text-red-600', bg: 'bg-red-100' }
  } else {
    if (bodyFat < 6) return { label: 'Essential', color: 'text-blue-600', bg: 'bg-blue-100' }
    if (bodyFat < 14) return { label: 'Athletic', color: 'text-green-600', bg: 'bg-green-100' }
    if (bodyFat < 18) return { label: 'Fitness', color: 'text-green-600', bg: 'bg-green-100' }
    if (bodyFat < 25) return { label: 'Average', color: 'text-yellow-600', bg: 'bg-yellow-100' }
    return { label: 'Obese', color: 'text-red-600', bg: 'bg-red-100' }
  }
}

const emptyFormData = {
  height: '',
  heightUnit: 'cm',
  currentWeight: '',
  targetWeight: '',
  weightUnit: 'kg',
  fitnessGoals: [],
  targetDate: '',
  activityLevel: '',
  // Advanced body composition
  bodyFatPercentage: '',
  muscleMass: '',
  waistCircumference: '',
  hipCircumference: '',
  neckCircumference: '',
}

function HealthGoalsTab() {
  const [formData, setFormData] = useState(emptyFormData)
  const [originalData, setOriginalData] = useState(emptyFormData)
  const [errors, setErrors] = useState({})
  const [saveStatus, setSaveStatus] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showAdvanced, setShowAdvanced] = useState(false)
  const [userGender, setUserGender] = useState('male') // For Navy body fat calculation

  // Calculate BMI locally from form data
  const bmi = calculateBMI(formData.currentWeight, formData.height, formData.weightUnit, formData.heightUnit)
  const bmiCategory = getBMICategory(bmi)
  const isDirty = JSON.stringify(formData) !== JSON.stringify(originalData)

  // Debug logging
  console.log('Form state:', { formData, originalData, isDirty, isLoading, saveStatus })

  // Load profile data on mount
  useEffect(() => {
    loadProfile()
  }, [])

  const loadProfile = async () => {
    setIsLoading(true)

    try {
      const token = localStorage.getItem('access_token')
      if (!token) {
        // No token - just show empty form
        setIsLoading(false)
        return
      }

      const response = await authFetch(getApiUrl('/api/v1/profile/health'))

      if (response.ok) {
        const data = await response.json()
        const fitnessGoals = data.fitness_goals && Array.isArray(data.fitness_goals) ? data.fitness_goals : []

        const loadedData = {
          height: data.height != null ? data.height : '',
          heightUnit: data.height_unit || 'cm',
          currentWeight: data.current_weight != null ? data.current_weight : '',
          targetWeight: data.target_weight != null ? data.target_weight : '',
          weightUnit: data.weight_unit || 'kg',
          fitnessGoals: fitnessGoals,
          targetDate: data.target_date || '',
          activityLevel: data.activity_level || '',
          // Body composition
          bodyFatPercentage: data.body_fat_percentage != null ? data.body_fat_percentage : '',
          muscleMass: data.muscle_mass != null ? data.muscle_mass : '',
          waistCircumference: data.waist_circumference != null ? data.waist_circumference : '',
          hipCircumference: data.hip_circumference != null ? data.hip_circumference : '',
          neckCircumference: data.neck_circumference != null ? data.neck_circumference : '',
        }
        setFormData(loadedData)
        setOriginalData(loadedData)

        // Show advanced section if any body composition data exists
        if (data.body_fat_percentage || data.waist_circumference || data.hip_circumference || data.neck_circumference) {
          setShowAdvanced(true)
        }
      }

      // Fetch user gender for Navy body fat calculation
      const userResponse = await authFetch(getApiUrl('/api/v1/auth/me'))
      if (userResponse.ok) {
        const userData = await userResponse.json()
        if (userData.gender) {
          setUserGender(userData.gender)
        }
      }
      // If response not ok, just show empty form
    } catch (error) {
      console.error('Error loading profile:', error)
      // On error, just show empty form - don't block the user
    } finally {
      setIsLoading(false)
    }
  }

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))
    setSaveStatus(null)

    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: null }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    const height = parseFloat(formData.height)
    const currentWeight = parseFloat(formData.currentWeight)
    const targetWeight = parseFloat(formData.targetWeight)

    if (formData.height !== '' && (!isNaN(height) && height <= 0)) {
      newErrors.height = 'Height must be a positive number'
    } else if (!isNaN(height) && formData.heightUnit === 'cm' && (height < 50 || height > 300)) {
      newErrors.height = 'Height must be between 50-300 cm'
    }

    if (formData.currentWeight !== '' && (!isNaN(currentWeight) && currentWeight <= 0)) {
      newErrors.currentWeight = 'Weight must be a positive number'
    } else if (!isNaN(currentWeight) && formData.weightUnit === 'kg' && (currentWeight < 20 || currentWeight > 500)) {
      newErrors.currentWeight = 'Weight must be between 20-500 kg'
    }

    if (formData.targetWeight !== '' && (!isNaN(targetWeight) && targetWeight <= 0)) {
      newErrors.targetWeight = 'Target weight must be a positive number'
    } else if (!isNaN(targetWeight) && formData.weightUnit === 'kg' && (targetWeight < 20 || targetWeight > 500)) {
      newErrors.targetWeight = 'Target weight must be between 20-500 kg'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSave = async () => {
    if (!validateForm()) return

    setSaveStatus('saving')

    try {
      const token = localStorage.getItem('access_token')
      if (!token) {
        // No token - save locally only
        setOriginalData(formData)
        setSaveStatus('success')
        setTimeout(() => setSaveStatus(null), 3000)
        return
      }

      // Convert numeric values properly - empty string becomes null, numbers stay as numbers
      const parseNumber = (val) => {
        if (val === '' || val === null || val === undefined) return null
        const num = typeof val === 'number' ? val : parseFloat(val)
        return isNaN(num) ? null : num
      }

      const requestBody = {
        height: parseNumber(formData.height),
        height_unit: formData.heightUnit,
        current_weight: parseNumber(formData.currentWeight),
        target_weight: parseNumber(formData.targetWeight),
        weight_unit: formData.weightUnit,
        fitness_goals: formData.fitnessGoals.length > 0 ? formData.fitnessGoals : null,
        target_date: formData.targetDate || null,
        activity_level: formData.activityLevel || null,
        // Body composition
        body_fat_percentage: parseNumber(formData.bodyFatPercentage),
        muscle_mass: parseNumber(formData.muscleMass),
        waist_circumference: parseNumber(formData.waistCircumference),
        hip_circumference: parseNumber(formData.hipCircumference),
        neck_circumference: parseNumber(formData.neckCircumference),
      }

      console.log('Saving health profile:', requestBody) // Debug log

      const response = await authFetch(getApiUrl('/api/v1/profile/health'), {
        method: 'PUT',
        body: JSON.stringify(requestBody),
      })

      if (response.ok) {
        const data = await response.json()
        const fitnessGoals = data.fitness_goals && Array.isArray(data.fitness_goals) ? data.fitness_goals : []

        const savedData = {
          height: data.height != null ? data.height : '',
          heightUnit: data.height_unit || 'cm',
          currentWeight: data.current_weight != null ? data.current_weight : '',
          targetWeight: data.target_weight != null ? data.target_weight : '',
          weightUnit: data.weight_unit || 'kg',
          fitnessGoals: fitnessGoals,
          targetDate: data.target_date || '',
          activityLevel: data.activity_level || '',
          // Body composition
          bodyFatPercentage: data.body_fat_percentage != null ? data.body_fat_percentage : '',
          muscleMass: data.muscle_mass != null ? data.muscle_mass : '',
          waistCircumference: data.waist_circumference != null ? data.waist_circumference : '',
          hipCircumference: data.hip_circumference != null ? data.hip_circumference : '',
          neckCircumference: data.neck_circumference != null ? data.neck_circumference : '',
        }
        setFormData(savedData)
        setOriginalData(savedData)
        setSaveStatus('success')
        console.log('Profile saved successfully:', savedData) // Debug log
      } else {
        const errorData = await response.json().catch(() => ({}))
        console.error('Save failed:', response.status, errorData)
        throw new Error('Failed to save')
      }
    } catch (error) {
      console.error('Error saving profile:', error)
      setSaveStatus('error')
    }

    setTimeout(() => setSaveStatus(null), 3000)
  }

  const handleCancel = () => {
    setFormData(originalData)
    setErrors({})
    setSaveStatus(null)
  }

  // Loading state
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-sage-500 animate-spin" />
        <span className="ml-3 text-sage-600">Loading...</span>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Success Message */}
      {saveStatus === 'success' && (
        <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-lg">
          <Check className="w-5 h-5 text-green-600" />
          <span className="text-green-700 font-medium">Changes saved successfully!</span>
        </div>
      )}

      {/* Error Message */}
      {saveStatus === 'error' && (
        <div className="flex items-center gap-2 p-4 bg-red-50 border border-red-200 rounded-lg">
          <AlertCircle className="w-5 h-5 text-red-600" />
          <span className="text-red-700 font-medium">Failed to save. Please try again.</span>
        </div>
      )}

      {/* Physical Stats Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Scale className="w-5 h-5 text-sage-600" />
          Physical Stats
        </h3>

        <div className="grid sm:grid-cols-2 gap-6">
          {/* Height */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2">
              Height
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="any"
                value={formData.height}
                onChange={(e) => handleChange('height', e.target.value)}
                className={`flex-1 px-4 py-2.5 rounded-lg border ${
                  errors.height
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-sage-300 focus:border-sage-500 focus:ring-sage-500'
                } focus:outline-none focus:ring-2 focus:ring-opacity-50`}
                placeholder="Enter your height"
              />
              <select
                value={formData.heightUnit}
                onChange={(e) => handleChange('heightUnit', e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50 bg-white"
              >
                <option value="cm">cm</option>
                <option value="ft">ft</option>
              </select>
            </div>
            {errors.height && (
              <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.height}
              </p>
            )}
          </div>

          {/* Current Weight */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2">
              Current Weight
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="any"
                value={formData.currentWeight}
                onChange={(e) => handleChange('currentWeight', e.target.value)}
                className={`flex-1 px-4 py-2.5 rounded-lg border ${
                  errors.currentWeight
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-sage-300 focus:border-sage-500 focus:ring-sage-500'
                } focus:outline-none focus:ring-2 focus:ring-opacity-50`}
                placeholder="Enter your weight"
              />
              <select
                value={formData.weightUnit}
                onChange={(e) => handleChange('weightUnit', e.target.value)}
                className="px-3 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50 bg-white"
              >
                <option value="kg">kg</option>
                <option value="lbs">lbs</option>
              </select>
            </div>
            {errors.currentWeight && (
              <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.currentWeight}
              </p>
            )}
          </div>

          {/* Target Weight */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2">
              Target Weight
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="any"
                value={formData.targetWeight}
                onChange={(e) => handleChange('targetWeight', e.target.value)}
                className={`flex-1 px-4 py-2.5 rounded-lg border ${
                  errors.targetWeight
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500'
                    : 'border-sage-300 focus:border-sage-500 focus:ring-sage-500'
                } focus:outline-none focus:ring-2 focus:ring-opacity-50`}
                placeholder="Enter target weight"
              />
              <span className="px-3 py-2.5 text-sage-600 bg-sage-100 rounded-lg">
                {formData.weightUnit}
              </span>
            </div>
            {errors.targetWeight && (
              <p className="mt-1.5 text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.targetWeight}
              </p>
            )}
          </div>

          {/* BMI Display */}
          <div>
            <label className="block text-sm font-medium text-sage-700 mb-2">
              BMI (calculated)
            </label>
            <div className="px-4 py-2.5 rounded-lg border border-sage-200 bg-sage-50 flex items-center justify-between">
              <span className="text-lg font-semibold text-sage-900">
                {bmi || '--'}
              </span>
              {bmiCategory && (
                <span className={`text-sm font-medium px-3 py-1 rounded-full ${bmiCategory.bg} ${bmiCategory.color}`}>
                  {bmiCategory.label}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-sage-500">
              Enter height and weight to calculate BMI
            </p>
          </div>
        </div>
      </section>

      {/* Fitness Goals Section - Multiselect */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-sage-600" />
          Fitness Goals
          <span className="text-sm font-normal text-sage-500">(select all that apply)</span>
        </h3>

        <div className="space-y-3">
          {fitnessGoals.map((goal) => {
            const isSelected = formData.fitnessGoals.includes(goal.id)
            return (
              <label
                key={goal.id}
                className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-sage-500 bg-sage-50'
                    : 'border-sage-200 hover:border-sage-300'
                }`}
              >
                <input
                  type="checkbox"
                  value={goal.id}
                  checked={isSelected}
                  onChange={(e) => {
                    const goalId = e.target.value
                    if (e.target.checked) {
                      handleChange('fitnessGoals', [...formData.fitnessGoals, goalId])
                    } else {
                      handleChange('fitnessGoals', formData.fitnessGoals.filter(g => g !== goalId))
                    }
                  }}
                  className="mt-0.5 w-4 h-4 text-sage-500 border-sage-300 rounded focus:ring-sage-500"
                />
                <div>
                  <span className="font-medium text-sage-900">{goal.label}</span>
                  <p className="text-sm text-sage-500">{goal.description}</p>
                </div>
              </label>
            )
          })}
        </div>

      </section>

      {/* Activity Level Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-sage-600" />
          Activity Level
        </h3>

        <div className="space-y-3">
          {activityLevels.map((level) => (
            <label
              key={level.id}
              className={`flex items-start gap-3 p-4 rounded-lg border cursor-pointer transition-colors ${
                formData.activityLevel === level.id
                  ? 'border-sage-500 bg-sage-50'
                  : 'border-sage-200 hover:border-sage-300'
              }`}
            >
              <input
                type="radio"
                name="activityLevel"
                value={level.id}
                checked={formData.activityLevel === level.id}
                onChange={(e) => handleChange('activityLevel', e.target.value)}
                className="mt-0.5 w-4 h-4 text-sage-500 border-sage-300 focus:ring-sage-500"
              />
              <div>
                <span className="font-medium text-sage-900">{level.label}</span>
                <p className="text-sm text-sage-500">{level.description}</p>
              </div>
            </label>
          ))}
        </div>
      </section>

      {/* Advanced Measurements Section - Expandable */}
      <section className="border border-sage-200 rounded-lg overflow-hidden">
        <button
          type="button"
          onClick={() => setShowAdvanced(!showAdvanced)}
          className="w-full flex items-center justify-between p-4 bg-sage-50 hover:bg-sage-100 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Ruler className="w-5 h-5 text-sage-600" />
            <span className="text-lg font-semibold text-sage-900">Advanced Measurements</span>
            <span className="text-sm text-sage-500">(optional)</span>
          </div>
          {showAdvanced ? (
            <ChevronUp className="w-5 h-5 text-sage-500" />
          ) : (
            <ChevronDown className="w-5 h-5 text-sage-500" />
          )}
        </button>

        {showAdvanced && (
          <div className="p-4 space-y-6 border-t border-sage-200">
            {/* Info Banner */}
            <div className="flex items-start gap-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <Info className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-sm text-blue-700">
                <p className="font-medium mb-1">More accurate calculations</p>
                <p>Body composition data enables the Katch-McArdle formula for BMR, which is more accurate than weight-based formulas for people who know their body fat percentage.</p>
              </div>
            </div>

            {/* Body Fat Percentage */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-2">
                  Body Fat Percentage
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    min="1"
                    max="70"
                    value={formData.bodyFatPercentage}
                    onChange={(e) => handleChange('bodyFatPercentage', e.target.value === '' ? '' : parseFloat(e.target.value))}
                    className="flex-1 px-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                    placeholder="e.g., 18.5"
                  />
                  <span className="px-3 py-2.5 text-sage-600 bg-sage-100 rounded-lg">%</span>
                </div>
                {formData.bodyFatPercentage && (
                  <div className="mt-2">
                    {(() => {
                      const category = getBodyFatCategory(formData.bodyFatPercentage, userGender)
                      return category ? (
                        <span className={`text-sm font-medium px-3 py-1 rounded-full ${category.bg} ${category.color}`}>
                          {category.label}
                        </span>
                      ) : null
                    })()}
                  </div>
                )}
              </div>

              {/* Lean Body Mass (calculated) */}
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-2">
                  Lean Body Mass (calculated)
                </label>
                <div className="px-4 py-2.5 rounded-lg border border-sage-200 bg-sage-50">
                  <span className="text-lg font-semibold text-sage-900">
                    {calculateLeanBodyMass(formData.currentWeight, formData.bodyFatPercentage, formData.weightUnit) || '--'} kg
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-sage-500">
                  Calculated from weight and body fat %
                </p>
              </div>
            </div>

            {/* Body Measurements for Navy Calculator */}
            <div>
              <h4 className="text-sm font-semibold text-sage-800 mb-3 flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                Body Measurements
                <span className="font-normal text-sage-500">(for Navy body fat calculator)</span>
              </h4>

              <div className="grid sm:grid-cols-3 gap-4">
                {/* Waist */}
                <div>
                  <label className="block text-sm font-medium text-sage-700 mb-2">
                    Waist (at navel)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.1"
                      value={formData.waistCircumference}
                      onChange={(e) => handleChange('waistCircumference', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      className="flex-1 px-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                      placeholder="e.g., 80"
                    />
                    <span className="px-3 py-2.5 text-sage-600 bg-sage-100 rounded-lg">cm</span>
                  </div>
                </div>

                {/* Hip (required for women) */}
                <div>
                  <label className="block text-sm font-medium text-sage-700 mb-2">
                    Hip (widest point)
                    {userGender === 'female' && <span className="text-red-500 ml-1">*</span>}
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.1"
                      value={formData.hipCircumference}
                      onChange={(e) => handleChange('hipCircumference', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      className="flex-1 px-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                      placeholder="e.g., 95"
                    />
                    <span className="px-3 py-2.5 text-sage-600 bg-sage-100 rounded-lg">cm</span>
                  </div>
                </div>

                {/* Neck */}
                <div>
                  <label className="block text-sm font-medium text-sage-700 mb-2">
                    Neck (below larynx)
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="number"
                      step="0.1"
                      value={formData.neckCircumference}
                      onChange={(e) => handleChange('neckCircumference', e.target.value === '' ? '' : parseFloat(e.target.value))}
                      className="flex-1 px-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                      placeholder="e.g., 38"
                    />
                    <span className="px-3 py-2.5 text-sage-600 bg-sage-100 rounded-lg">cm</span>
                  </div>
                </div>
              </div>

              {/* Navy Body Fat Calculator Result */}
              {formData.waistCircumference && formData.neckCircumference && formData.height && (
                <div className="mt-4 p-4 bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-indigo-600 font-medium">Navy Method Estimate</p>
                      <p className="text-2xl font-bold text-indigo-900">
                        {calculateNavyBodyFat(
                          formData.waistCircumference,
                          formData.hipCircumference,
                          formData.neckCircumference,
                          formData.heightUnit === 'cm' ? formData.height : formData.height * 30.48,
                          userGender
                        ) || '--'}%
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const navyBf = calculateNavyBodyFat(
                          formData.waistCircumference,
                          formData.hipCircumference,
                          formData.neckCircumference,
                          formData.heightUnit === 'cm' ? formData.height : formData.height * 30.48,
                          userGender
                        )
                        if (navyBf) {
                          handleChange('bodyFatPercentage', navyBf)
                        }
                      }}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                    >
                      Use this value
                    </button>
                  </div>
                  <p className="text-xs text-indigo-500 mt-2">
                    Calculated using the U.S. Navy body fat formula
                  </p>
                </div>
              )}
            </div>

            {/* Muscle Mass (optional) */}
            <div className="grid sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-sage-700 mb-2">
                  Muscle Mass (optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={formData.muscleMass}
                    onChange={(e) => handleChange('muscleMass', e.target.value === '' ? '' : parseFloat(e.target.value))}
                    className="flex-1 px-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
                    placeholder="If known from body scan"
                  />
                  <span className="px-3 py-2.5 text-sage-600 bg-sage-100 rounded-lg">
                    {formData.weightUnit}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-sage-500">
                  From DEXA scan or body composition scale
                </p>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-sage-200">
        <button
          onClick={() => {
            console.log('Save button clicked! isDirty:', isDirty, 'saveStatus:', saveStatus)
            handleSave()
          }}
          disabled={saveStatus === 'saving'}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 bg-sage-500 hover:bg-sage-600 disabled:bg-sage-300 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition-colors"
        >
          {saveStatus === 'saving' ? (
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
        <button
          onClick={handleCancel}
          disabled={!isDirty}
          className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-6 py-3 border border-sage-300 hover:bg-sage-50 disabled:opacity-50 disabled:cursor-not-allowed text-sage-700 font-semibold rounded-lg transition-colors"
        >
          <X className="w-4 h-4" />
          Cancel
        </button>
      </div>
    </div>
  )
}

export default HealthGoalsTab
