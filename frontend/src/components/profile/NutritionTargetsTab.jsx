import { useState, useEffect } from 'react'
import {
  Flame,
  Droplets,
  Target,
  Calculator,
  TrendingDown,
  TrendingUp,
  Minus,
  Save,
  Loader2,
  Check,
  RefreshCw,
  Utensils,
  PieChart,
  AlertTriangle,
  Calendar,
  Goal,
  X,
} from 'lucide-react'
import { authFetch, getApiUrl } from '../../services/api'

// Activity level multipliers for TDEE calculation
const ACTIVITY_MULTIPLIERS = {
  sedentary: { value: 1.2, label: 'Sedentary', description: 'Little or no exercise' },
  lightly_active: { value: 1.375, label: 'Lightly Active', description: '1-3 days/week' },
  moderately_active: { value: 1.55, label: 'Moderately Active', description: '3-5 days/week' },
  very_active: { value: 1.725, label: 'Very Active', description: '6-7 days/week' },
  athlete: { value: 1.9, label: 'Athlete', description: 'Intense daily training' },
}

// Macro presets
const MACRO_PRESETS = [
  { id: 'balanced', label: 'Balanced', carbs: 40, protein: 30, fat: 30 },
  { id: 'high_protein', label: 'High Protein', carbs: 30, protein: 40, fat: 30 },
  { id: 'low_carb', label: 'Low Carb', carbs: 20, protein: 35, fat: 45 },
  { id: 'keto', label: 'Keto', carbs: 5, protein: 25, fat: 70 },
]

// Default meal distribution
const DEFAULT_MEALS = [
  { id: 'breakfast', label: 'Breakfast', percentage: 25 },
  { id: 'lunch', label: 'Lunch', percentage: 35 },
  { id: 'dinner', label: 'Dinner', percentage: 30 },
  { id: 'snacks', label: 'Snacks', percentage: 10 },
]

// Calculate BMR using Mifflin-St Jeor equation
function calculateBMR(weight, height, age, gender = 'male') {
  if (!weight || !height || !age) return null
  // BMR = (10 × weight in kg) + (6.25 × height in cm) - (5 × age) + s
  // s = +5 for males, -161 for females
  const s = gender === 'male' ? 5 : -161
  return Math.round((10 * weight) + (6.25 * height) - (5 * age) + s)
}

// Calculate BMR using Katch-McArdle equation (more accurate when body fat % is known)
// BMR = 370 + (21.6 × lean body mass in kg)
function calculateBMRKatchMcArdle(weight, bodyFatPercentage) {
  if (!weight || !bodyFatPercentage) return null
  const leanBodyMass = weight * (1 - bodyFatPercentage / 100)
  return Math.round(370 + (21.6 * leanBodyMass))
}

// Calculate TDEE from BMR and activity level
function calculateTDEE(bmr, activityLevel) {
  if (!bmr || !activityLevel) return null
  const multiplier = ACTIVITY_MULTIPLIERS[activityLevel]?.value || 1.2
  return Math.round(bmr * multiplier)
}

// Calculate macros in grams from calories and percentages
function calculateMacroGrams(calories, carbPercent, proteinPercent, fatPercent) {
  return {
    carbs: Math.round((calories * (carbPercent / 100)) / 4), // 4 cal/g
    protein: Math.round((calories * (proteinPercent / 100)) / 4), // 4 cal/g
    fat: Math.round((calories * (fatPercent / 100)) / 9), // 9 cal/g
  }
}

// Calculate weekly weight change from calorie deficit/surplus
function calculateWeeklyChange(deficit) {
  // 7700 calories = 1 kg of fat
  return (deficit * 7 / 7700).toFixed(2)
}

// Calculate weeks between two dates
function calculateWeeksUntil(targetDate) {
  if (!targetDate) return null
  const today = new Date()
  const target = new Date(targetDate)
  const diffTime = target - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(0, Math.ceil(diffDays / 7))
}

// Calculate required weekly weight change to reach goal
function calculateRequiredWeeklyChange(currentWeight, targetWeight, weeks) {
  if (!currentWeight || !targetWeight || !weeks || weeks === 0) return null
  const totalChange = currentWeight - targetWeight
  return totalChange / weeks
}

// Calculate required daily deficit to achieve weekly change
function calculateRequiredDeficit(weeklyChange) {
  if (!weeklyChange) return null
  // 7700 kcal = 1 kg, divide by 7 for daily
  return Math.round((weeklyChange * 7700) / 7)
}

// Calculate healthy target date for given weight change (max 1 kg/week for loss, 0.5 kg/week for gain)
function calculateHealthyTargetDate(currentWeight, targetWeight) {
  if (!currentWeight || !targetWeight) return null
  const totalChange = Math.abs(currentWeight - targetWeight)
  const isLoss = currentWeight > targetWeight
  const healthyWeeklyRate = isLoss ? 1 : 0.5 // 1 kg/week max for loss, 0.5 kg/week for gain
  const weeksNeeded = Math.ceil(totalChange / healthyWeeklyRate)
  const targetDate = new Date()
  targetDate.setDate(targetDate.getDate() + (weeksNeeded * 7))
  return targetDate
}

// Format date for display
function formatDate(date) {
  if (!date) return ''
  const d = new Date(date)
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

// Goal Analysis Component
function GoalAnalysisSection({ currentWeight, targetWeight, targetDate, tdee, onCaloriesUpdate }) {
  const weightDifference = currentWeight - targetWeight
  const isLoss = weightDifference > 0
  const absWeightChange = Math.abs(weightDifference)

  const weeksUntilTarget = calculateWeeksUntil(targetDate)
  const requiredWeeklyChange = calculateRequiredWeeklyChange(currentWeight, targetWeight, weeksUntilTarget)
  const absRequiredWeeklyChange = Math.abs(requiredWeeklyChange || 0)

  // Check if goal is healthy (max 1 kg/week for loss, 0.5 kg/week for gain)
  const healthyMaxWeekly = isLoss ? 1 : 0.5
  const isHealthyGoal = absRequiredWeeklyChange <= healthyMaxWeekly

  // Calculate required daily deficit/surplus
  const requiredDailyDeficit = calculateRequiredDeficit(requiredWeeklyChange)
  const requiredCalories = tdee ? tdee - (requiredDailyDeficit || 0) : null

  // Calculate healthy alternative date
  const healthyTargetDate = calculateHealthyTargetDate(currentWeight, targetWeight)
  const healthyWeeklyRate = isLoss ? 1 : 0.5
  const healthyDailyDeficit = calculateRequiredDeficit(isLoss ? healthyWeeklyRate : -healthyWeeklyRate)
  const healthyCalories = tdee ? tdee - healthyDailyDeficit : null

  // If no target date set, show simple goal info
  if (!targetDate) {
    return (
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Goal className="w-5 h-5 text-blue-600" />
          Your Weight Goal
        </h3>
        <div className="bg-white rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-sage-500">Goal</p>
              <p className="text-lg font-semibold text-sage-900">
                {isLoss ? 'Lose' : 'Gain'} {absWeightChange.toFixed(1)} kg
              </p>
              <p className="text-sm text-sage-500 mt-1">
                {currentWeight.toFixed(1)} kg → {targetWeight.toFixed(1)} kg
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-sage-500">Set a target date</p>
              <p className="text-sm text-sage-600">in Health & Goals tab</p>
              <p className="text-sm text-sage-600">for detailed analysis</p>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className={`rounded-xl p-6 border ${
      isHealthyGoal
        ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
        : 'bg-gradient-to-r from-amber-50 to-orange-50 border-amber-200'
    }`}>
      <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
        <Goal className="w-5 h-5 text-blue-600" />
        Goal Analysis
        {!isHealthyGoal && (
          <span className="ml-2 px-2 py-0.5 bg-amber-100 text-amber-700 text-xs font-medium rounded-full flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            Aggressive Goal
          </span>
        )}
      </h3>

      {/* Goal Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        <div className="bg-white rounded-lg p-4">
          <p className="text-xs text-sage-500 mb-1">Goal</p>
          <p className="text-lg font-bold text-sage-900">
            {isLoss ? '-' : '+'}{absWeightChange.toFixed(1)} kg
          </p>
          <p className="text-xs text-sage-400">{isLoss ? 'Weight loss' : 'Weight gain'}</p>
        </div>
        <div className="bg-white rounded-lg p-4">
          <p className="text-xs text-sage-500 mb-1 flex items-center gap-1">
            <Calendar className="w-3 h-3" />
            Target Date
          </p>
          <p className="text-lg font-bold text-sage-900">{formatDate(targetDate)}</p>
          <p className="text-xs text-sage-400">{weeksUntilTarget} weeks left</p>
        </div>
        <div className="bg-white rounded-lg p-4">
          <p className="text-xs text-sage-500 mb-1">Required Weekly</p>
          <p className={`text-lg font-bold ${isHealthyGoal ? 'text-green-600' : 'text-amber-600'}`}>
            {isLoss ? '-' : '+'}{absRequiredWeeklyChange.toFixed(2)} kg
          </p>
          <p className="text-xs text-sage-400">per week</p>
        </div>
        <div className="bg-white rounded-lg p-4">
          <p className="text-xs text-sage-500 mb-1">Required Calories</p>
          <p className={`text-lg font-bold ${requiredCalories && requiredCalories < 1200 ? 'text-red-600' : 'text-sage-900'}`}>
            {requiredCalories ? requiredCalories : '--'}
          </p>
          <p className="text-xs text-sage-400">kcal/day</p>
        </div>
      </div>

      {/* Warning and Suggestion */}
      {!isHealthyGoal && (
        <div className="bg-white rounded-lg p-4 border-l-4 border-amber-400">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sage-900 mb-1">
                This goal requires {absRequiredWeeklyChange.toFixed(2)} kg/week
              </p>
              <p className="text-sm text-sage-600 mb-3">
                {isLoss
                  ? 'Losing more than 1 kg/week can lead to muscle loss, metabolic slowdown, and is harder to maintain.'
                  : 'Gaining more than 0.5 kg/week typically means excess fat gain rather than muscle.'}
              </p>

              <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                <p className="text-sm font-medium text-green-800 mb-2">
                  Recommended Healthy Alternative:
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-sage-500">Healthy rate:</span>
                    <span className="ml-2 font-semibold text-green-700">
                      {isLoss ? '-' : '+'}{healthyWeeklyRate} kg/week
                    </span>
                  </div>
                  <div>
                    <span className="text-sage-500">Target calories:</span>
                    <span className="ml-2 font-semibold text-green-700">
                      {healthyCalories} kcal/day
                    </span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-sage-500">Achievable by:</span>
                    <span className="ml-2 font-semibold text-green-700">
                      {formatDate(healthyTargetDate)}
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onCaloriesUpdate(healthyCalories)}
                  className="mt-3 w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Apply Healthy Target ({healthyCalories} kcal/day)
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Healthy goal confirmation */}
      {isHealthyGoal && (
        <div className="bg-white rounded-lg p-4 border-l-4 border-green-400">
          <div className="flex items-start gap-3">
            <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
            <div className="flex-1">
              <p className="font-medium text-sage-900 mb-1">
                This is a healthy, achievable goal!
              </p>
              <p className="text-sm text-sage-600 mb-3">
                {absRequiredWeeklyChange.toFixed(2)} kg/week is within the recommended range
                {isLoss ? ' (max 1 kg/week for weight loss)' : ' (max 0.5 kg/week for weight gain)'}.
              </p>
              {requiredCalories && (
                <button
                  onClick={() => onCaloriesUpdate(requiredCalories)}
                  className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Apply Goal Calories ({requiredCalories} kcal/day)
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Warning if calories too low */}
      {requiredCalories && requiredCalories < 1200 && (
        <div className="mt-4 bg-red-50 rounded-lg p-4 border border-red-200">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-red-500 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-medium text-red-800">Warning: Very Low Calorie Intake</p>
              <p className="text-sm text-red-700">
                {requiredCalories} kcal/day is below the minimum recommended intake (1200 kcal).
                This can be harmful to your health. Please consult a healthcare professional.
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

function NutritionTargetsTab() {
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [showSaved, setShowSaved] = useState(false)

  // User profile data (from health profile)
  const [userData, setUserData] = useState({
    weight: null,
    height: null,
    age: null,
    gender: 'male',
    activityLevel: 'moderately_active',
    fitnessGoals: [],
    bodyFatPercentage: null, // For Katch-McArdle formula
  })

  // Goal data (from health profile)
  const [goalData, setGoalData] = useState({
    targetWeight: null,
    targetDate: null,
    weightUnit: 'kg',
  })

  // Nutrition targets
  const [targets, setTargets] = useState({
    calories: 2000,
    carbPercent: 40,
    proteinPercent: 30,
    fatPercent: 30,
    fiber: 25,
    water: 2,
    mealsPerDay: 4,
    mealDistribution: DEFAULT_MEALS,
    selectedPreset: 'balanced',
  })

  // Calculated values
  const [calculations, setCalculations] = useState({
    bmr: null,
    tdee: null,
    deficit: 0,
    bmrFormula: 'mifflin', // 'mifflin' or 'katch' to track which formula is used
  })

  // Load data on mount
  useEffect(() => {
    loadData()
  }, [])

  // Recalculate when user data or goal data changes
  useEffect(() => {
    if (userData.weight && userData.height && userData.age) {
      let bmr = null
      let bmrFormula = 'mifflin'

      // Prefer Katch-McArdle when body fat % is available (more accurate)
      if (userData.bodyFatPercentage) {
        bmr = calculateBMRKatchMcArdle(userData.weight, userData.bodyFatPercentage)
        bmrFormula = 'katch'
      } else {
        bmr = calculateBMR(userData.weight, userData.height, userData.age, userData.gender)
        bmrFormula = 'mifflin'
      }

      const tdee = calculateTDEE(bmr, userData.activityLevel)

      // Calculate recommended deficit/surplus based on weight goals
      // Priority: actual weight target > fitness goals selection
      let deficit = 0
      if (goalData.targetWeight && userData.weight) {
        // Use actual weight direction to determine deficit/surplus
        if (goalData.targetWeight < userData.weight) {
          // User wants to LOSE weight
          deficit = 500 // 500 kcal deficit
        } else if (goalData.targetWeight > userData.weight) {
          // User wants to GAIN weight
          deficit = -300 // 300 kcal surplus
        }
        // If target == current, deficit stays 0 (maintenance)
      } else if (userData.fitnessGoals?.includes('lose_weight')) {
        // Fallback to fitness goals if no weight target set
        deficit = 500
      } else if (userData.fitnessGoals?.includes('gain_muscle')) {
        deficit = -300
      }

      setCalculations({ bmr, tdee, deficit, bmrFormula })
    }
  }, [userData, goalData])

  const loadData = async () => {
    setIsLoading(true)
    const token = localStorage.getItem('access_token')

    if (!token) {
      setIsLoading(false)
      return
    }

    try {
      // Load health profile for user stats
      const healthResponse = await authFetch(getApiUrl('/api/v1/profile/health'))
      if (healthResponse.ok) {
        const healthData = await healthResponse.json()

        // Calculate age from date of birth if available
        let age = 30 // default
        // We'd need user's date_of_birth from auth/me endpoint

        // Get user data for age and gender
        let userGender = 'male' // default
        const userResponse = await authFetch(getApiUrl('/api/v1/auth/me'))
        if (userResponse.ok) {
          const user = await userResponse.json()
          if (user.date_of_birth) {
            const birthDate = new Date(user.date_of_birth)
            const today = new Date()
            age = today.getFullYear() - birthDate.getFullYear()
            const monthDiff = today.getMonth() - birthDate.getMonth()
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
              age--
            }
          }
          if (user.gender) {
            userGender = user.gender
          }
        }

        // Convert height and weight to metric if needed
        let weightKg = healthData.current_weight
        let heightCm = healthData.height

        if (healthData.weight_unit === 'lbs' && weightKg) {
          weightKg = weightKg * 0.453592
        }
        if (healthData.height_unit === 'ft' && heightCm) {
          heightCm = heightCm * 30.48
        }

        setUserData({
          weight: weightKg,
          height: heightCm,
          age,
          gender: userGender,
          activityLevel: healthData.activity_level || 'moderately_active',
          fitnessGoals: healthData.fitness_goals || [],
          bodyFatPercentage: healthData.body_fat_percentage || null,
        })

        // Load goal data
        let targetWeightKg = healthData.target_weight
        if (healthData.weight_unit === 'lbs' && targetWeightKg) {
          targetWeightKg = targetWeightKg * 0.453592
        }
        setGoalData({
          targetWeight: targetWeightKg,
          targetDate: healthData.target_date || null,
          weightUnit: healthData.weight_unit || 'kg',
        })

        // Calculate default calories based on weight goals (used if no saved targets)
        let defaultCalories = null
        if (weightKg && heightCm && age) {
          let bmr
          if (healthData.body_fat_percentage) {
            bmr = calculateBMRKatchMcArdle(weightKg, healthData.body_fat_percentage)
          } else {
            bmr = calculateBMR(weightKg, heightCm, age, userGender)
          }
          const tdee = calculateTDEE(bmr, healthData.activity_level || 'moderately_active')

          if (tdee) {
            let deficit = 0
            if (targetWeightKg && weightKg) {
              if (targetWeightKg < weightKg) {
                deficit = 500
              } else if (targetWeightKg > weightKg) {
                deficit = -300
              }
            } else if (healthData.fitness_goals?.includes('lose_weight')) {
              deficit = 500
            } else if (healthData.fitness_goals?.includes('gain_muscle')) {
              deficit = -300
            }
            defaultCalories = tdee - deficit
          }
        }

        // Load saved nutrition targets from API
        const targetsResponse = await authFetch(getApiUrl('/api/v1/nutrition/targets'))
        if (targetsResponse.ok) {
          const savedTargets = await targetsResponse.json()
          setTargets(prev => ({
            ...prev,
            calories: savedTargets.calories || defaultCalories || prev.calories,
            carbPercent: savedTargets.carb_percent ?? prev.carbPercent,
            proteinPercent: savedTargets.protein_percent ?? prev.proteinPercent,
            fatPercent: savedTargets.fat_percent ?? prev.fatPercent,
            selectedPreset: savedTargets.macro_preset || prev.selectedPreset,
            fiber: savedTargets.fiber ?? prev.fiber,
            water: savedTargets.water ?? prev.water,
            mealsPerDay: savedTargets.meals_per_day ?? prev.mealsPerDay,
            mealDistribution: savedTargets.meal_distribution || prev.mealDistribution,
          }))
        } else if (defaultCalories) {
          // No saved targets, use calculated defaults
          setTargets(prev => ({ ...prev, calories: defaultCalories }))
        }
      }
    } catch (error) {
      console.error('Error loading data:', error)
    }

    setIsLoading(false)
  }

  // Handle macro preset selection
  const handlePresetSelect = (preset) => {
    setTargets(prev => ({
      ...prev,
      carbPercent: preset.carbs,
      proteinPercent: preset.protein,
      fatPercent: preset.fat,
      selectedPreset: preset.id,
    }))
  }

  // Handle individual macro slider change (keeps total at 100%)
  const handleMacroChange = (macro, value) => {
    const newValue = parseInt(value)
    const others = ['carbPercent', 'proteinPercent', 'fatPercent'].filter(m => m !== macro)
    const currentOthersTotal = targets[others[0]] + targets[others[1]]
    const remaining = 100 - newValue

    // Distribute remaining proportionally
    const ratio = currentOthersTotal > 0 ? remaining / currentOthersTotal : 0.5
    const newOther1 = Math.round(targets[others[0]] * ratio)
    const newOther2 = remaining - newOther1

    setTargets(prev => ({
      ...prev,
      [macro]: newValue,
      [others[0]]: Math.max(0, newOther1),
      [others[1]]: Math.max(0, newOther2),
      selectedPreset: 'custom',
    }))
  }

  // Handle meal distribution change
  const handleMealDistributionChange = (mealId, value) => {
    const newValue = parseInt(value)
    const newDistribution = targets.mealDistribution.map(meal => {
      if (meal.id === mealId) {
        return { ...meal, percentage: newValue }
      }
      return meal
    })

    // Normalize to 100%
    const total = newDistribution.reduce((sum, m) => sum + m.percentage, 0)
    if (total !== 100) {
      const otherMeals = newDistribution.filter(m => m.id !== mealId)
      const otherTotal = otherMeals.reduce((sum, m) => sum + m.percentage, 0)
      const remaining = 100 - newValue

      newDistribution.forEach(meal => {
        if (meal.id !== mealId && otherTotal > 0) {
          meal.percentage = Math.round((meal.percentage / otherTotal) * remaining)
        }
      })

      // Fix rounding errors
      const newTotal = newDistribution.reduce((sum, m) => sum + m.percentage, 0)
      if (newTotal !== 100) {
        const lastOther = newDistribution.find(m => m.id !== mealId)
        if (lastOther) lastOther.percentage += (100 - newTotal)
      }
    }

    setTargets(prev => ({ ...prev, mealDistribution: newDistribution }))
  }

  // Handle meals per day change
  const handleMealsPerDayChange = (count) => {
    const newCount = parseInt(count)
    let newDistribution = []

    if (newCount === 3) {
      newDistribution = [
        { id: 'breakfast', label: 'Breakfast', percentage: 30 },
        { id: 'lunch', label: 'Lunch', percentage: 35 },
        { id: 'dinner', label: 'Dinner', percentage: 35 },
      ]
    } else if (newCount === 4) {
      newDistribution = DEFAULT_MEALS
    } else if (newCount === 5) {
      newDistribution = [
        { id: 'breakfast', label: 'Breakfast', percentage: 20 },
        { id: 'snack1', label: 'Morning Snack', percentage: 10 },
        { id: 'lunch', label: 'Lunch', percentage: 30 },
        { id: 'snack2', label: 'Afternoon Snack', percentage: 10 },
        { id: 'dinner', label: 'Dinner', percentage: 30 },
      ]
    } else if (newCount === 6) {
      newDistribution = [
        { id: 'breakfast', label: 'Breakfast', percentage: 20 },
        { id: 'snack1', label: 'Morning Snack', percentage: 10 },
        { id: 'lunch', label: 'Lunch', percentage: 25 },
        { id: 'snack2', label: 'Afternoon Snack', percentage: 10 },
        { id: 'dinner', label: 'Dinner', percentage: 25 },
        { id: 'snack3', label: 'Evening Snack', percentage: 10 },
      ]
    }

    setTargets(prev => ({ ...prev, mealsPerDay: newCount, mealDistribution: newDistribution }))
  }

  // Recalculate from TDEE
  const recalculateFromTDEE = () => {
    if (calculations.tdee) {
      let suggestedCalories = calculations.tdee
      if (userData.fitnessGoals?.includes('lose_weight')) {
        suggestedCalories = calculations.tdee - 500
      } else if (userData.fitnessGoals?.includes('gain_muscle')) {
        suggestedCalories = calculations.tdee + 300
      }
      setTargets(prev => ({ ...prev, calories: suggestedCalories }))
    }
  }

  // Handle target date change and save to backend
  const handleTargetDateChange = async (newDate) => {
    // Update local state immediately
    setGoalData(prev => ({ ...prev, targetDate: newDate || null }))

    // Save to backend
    try {
      await authFetch(getApiUrl('/api/v1/profile/health'), {
        method: 'PUT',
        body: JSON.stringify({
          target_date: newDate || null,
        }),
      })
    } catch (error) {
      console.error('Error saving target date:', error)
    }
  }

  // Handle save
  const handleSave = async () => {
    setIsSaving(true)

    const requestBody = {
      calories: targets.calories,
      carb_percent: targets.carbPercent,
      protein_percent: targets.proteinPercent,
      fat_percent: targets.fatPercent,
      macro_preset: targets.selectedPreset,
      fiber: targets.fiber,
      water: targets.water,
      meals_per_day: targets.mealsPerDay,
      meal_distribution: targets.mealDistribution,
    }

    try {
      const response = await authFetch(getApiUrl('/api/v1/nutrition/targets'), {
        method: 'PUT',
        body: JSON.stringify(requestBody),
      })

      if (!response.ok) {
        const error = await response.json()
        console.error('Error saving nutrition targets:', error)
      }
    } catch (error) {
      console.error('Error saving nutrition targets:', error)
    }

    setIsSaving(false)
    setShowSaved(true)
    setTimeout(() => setShowSaved(false), 2000)
  }

  // Calculate macro grams for display
  const macroGrams = calculateMacroGrams(
    targets.calories,
    targets.carbPercent,
    targets.proteinPercent,
    targets.fatPercent
  )

  // Calculate weekly weight change
  const weeklyChange = calculateWeeklyChange(calculations.deficit)

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-sage-500 animate-spin" />
        <span className="ml-3 text-sage-600">Loading nutrition targets...</span>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* TDEE Calculations Display */}
      <section className="bg-gradient-to-r from-sage-50 to-sage-100 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-sage-900 flex items-center gap-2">
            <Calculator className="w-5 h-5 text-sage-600" />
            Your Calculations
          </h3>
          <button
            onClick={recalculateFromTDEE}
            className="text-sm text-sage-600 hover:text-sage-800 flex items-center gap-1"
          >
            <RefreshCw className="w-4 h-4" />
            Recalculate
          </button>
        </div>

        {calculations.bmr && calculations.tdee ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs text-sage-500 mb-1">BMR</p>
              <p className="text-xl font-bold text-sage-900">{calculations.bmr} <span className="text-sm font-normal">kcal</span></p>
              <p className="text-xs text-sage-400">
                {calculations.bmrFormula === 'katch' ? (
                  <span className="text-green-600" title="More accurate formula using body fat %">Katch-McArdle</span>
                ) : (
                  'Mifflin-St Jeor'
                )}
              </p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs text-sage-500 mb-1">TDEE</p>
              <p className="text-xl font-bold text-sage-900">{calculations.tdee} <span className="text-sm font-normal">kcal</span></p>
              <p className="text-xs text-sage-400">Daily energy expenditure</p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs text-sage-500 mb-1">
                {calculations.deficit > 0 ? 'Deficit' : calculations.deficit < 0 ? 'Surplus' : 'Maintenance'}
              </p>
              <p className={`text-xl font-bold flex items-center gap-1 ${
                calculations.deficit > 0 ? 'text-green-600' : calculations.deficit < 0 ? 'text-orange-600' : 'text-sage-900'
              }`}>
                {calculations.deficit > 0 && <TrendingDown className="w-5 h-5" />}
                {calculations.deficit < 0 && <TrendingUp className="w-5 h-5" />}
                {calculations.deficit === 0 && <Minus className="w-5 h-5" />}
                {Math.abs(calculations.deficit)} <span className="text-sm font-normal">kcal</span>
              </p>
              <p className="text-xs text-sage-400">Daily difference</p>
            </div>
            <div className="bg-white rounded-lg p-4">
              <p className="text-xs text-sage-500 mb-1">Est. Weekly Change</p>
              <p className={`text-xl font-bold ${
                parseFloat(weeklyChange) > 0 ? 'text-green-600' : parseFloat(weeklyChange) < 0 ? 'text-orange-600' : 'text-sage-900'
              }`}>
                {weeklyChange > 0 ? '-' : weeklyChange < 0 ? '+' : ''}{Math.abs(weeklyChange)} <span className="text-sm font-normal">kg</span>
              </p>
              <p className="text-xs text-sage-400">Per week</p>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-lg p-4 text-center">
            <p className="text-sage-600">
              Complete your health profile (weight, height, date of birth) to see calculated TDEE.
            </p>
          </div>
        )}
      </section>

      {/* Daily Calorie Target */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Flame className="w-5 h-5 text-orange-500" />
          Daily Calorie Target
        </h3>
        <div className="bg-white border border-sage-200 rounded-xl p-6">
          <div className="flex items-center gap-4 mb-4">
            <input
              type="number"
              value={targets.calories}
              onChange={(e) => setTargets(prev => ({ ...prev, calories: parseInt(e.target.value) || 0 }))}
              className="w-32 text-2xl font-bold text-sage-900 border-b-2 border-sage-300 focus:border-sage-500 focus:outline-none text-center"
            />
            <span className="text-lg text-sage-600">kcal / day</span>
          </div>
          <input
            type="range"
            min="1200"
            max="4000"
            step="50"
            value={targets.calories}
            onChange={(e) => setTargets(prev => ({ ...prev, calories: parseInt(e.target.value) }))}
            className="w-full h-2 bg-sage-200 rounded-lg appearance-none cursor-pointer accent-sage-500"
          />
          <div className="flex justify-between text-xs text-sage-400 mt-1">
            <span>1200 kcal</span>
            <span>4000 kcal</span>
          </div>
        </div>
      </section>

      {/* Target Date */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-sage-600" />
          Target Date
        </h3>
        <div className="bg-white border border-sage-200 rounded-xl p-6">
          <p className="text-sm text-sage-600 mb-3">
            Set a target date to see detailed goal analysis and required daily intake.
          </p>
          <div className="flex items-center gap-2">
            <input
              type="date"
              value={goalData.targetDate || ''}
              onChange={(e) => handleTargetDateChange(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="px-4 py-2.5 rounded-lg border border-sage-300 focus:border-sage-500 focus:outline-none focus:ring-2 focus:ring-sage-500 focus:ring-opacity-50"
            />
            {goalData.targetDate && (
              <button
                type="button"
                onClick={() => handleTargetDateChange('')}
                className="p-2.5 text-sage-500 hover:text-sage-700 hover:bg-sage-100 rounded-lg transition-colors"
                title="Clear date"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Goal Analysis Section - only show when target date is set */}
      {goalData.targetWeight && userData.weight && goalData.targetDate && (
        <GoalAnalysisSection
          currentWeight={userData.weight}
          targetWeight={goalData.targetWeight}
          targetDate={goalData.targetDate}
          tdee={calculations.tdee}
          onCaloriesUpdate={(calories) => setTargets(prev => ({ ...prev, calories }))}
        />
      )}

      {/* Macro Split */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <PieChart className="w-5 h-5 text-sage-600" />
          Macro Split
        </h3>

        {/* Presets */}
        <div className="flex flex-wrap gap-2 mb-6">
          {MACRO_PRESETS.map(preset => (
            <button
              key={preset.id}
              onClick={() => handlePresetSelect(preset)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                targets.selectedPreset === preset.id
                  ? 'bg-sage-500 text-white'
                  : 'bg-sage-100 text-sage-700 hover:bg-sage-200'
              }`}
            >
              {preset.label}
            </button>
          ))}
          <button
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              targets.selectedPreset === 'custom'
                ? 'bg-sage-500 text-white'
                : 'bg-sage-100 text-sage-700 hover:bg-sage-200'
            }`}
          >
            Custom
          </button>
        </div>

        {/* Visual Pie Chart */}
        <div className="flex flex-col md:flex-row gap-6 items-center mb-6">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 100 100" className="transform -rotate-90">
              {/* Carbs */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="#22c55e"
                strokeWidth="20"
                strokeDasharray={`${targets.carbPercent * 2.51} 251`}
                strokeDashoffset="0"
              />
              {/* Protein */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="#3b82f6"
                strokeWidth="20"
                strokeDasharray={`${targets.proteinPercent * 2.51} 251`}
                strokeDashoffset={`-${targets.carbPercent * 2.51}`}
              />
              {/* Fat */}
              <circle
                cx="50"
                cy="50"
                r="40"
                fill="transparent"
                stroke="#f59e0b"
                strokeWidth="20"
                strokeDasharray={`${targets.fatPercent * 2.51} 251`}
                strokeDashoffset={`-${(targets.carbPercent + targets.proteinPercent) * 2.51}`}
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-sm font-semibold text-sage-700">{targets.calories} kcal</span>
            </div>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-green-500"></div>
              <span className="text-sm text-sage-700">Carbs: {targets.carbPercent}% ({macroGrams.carbs}g)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-blue-500"></div>
              <span className="text-sm text-sage-700">Protein: {targets.proteinPercent}% ({macroGrams.protein}g)</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded bg-amber-500"></div>
              <span className="text-sm text-sage-700">Fat: {targets.fatPercent}% ({macroGrams.fat}g)</span>
            </div>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-4">
          {/* Carbs */}
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-green-700">Carbohydrates</span>
              <span className="text-sm font-bold text-green-700">{targets.carbPercent}% ({macroGrams.carbs}g)</span>
            </div>
            <input
              type="range"
              min="5"
              max="70"
              value={targets.carbPercent}
              onChange={(e) => handleMacroChange('carbPercent', e.target.value)}
              className="w-full h-2 bg-green-200 rounded-lg appearance-none cursor-pointer accent-green-500"
            />
          </div>

          {/* Protein */}
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-blue-700">Protein</span>
              <span className="text-sm font-bold text-blue-700">{targets.proteinPercent}% ({macroGrams.protein}g)</span>
            </div>
            <input
              type="range"
              min="10"
              max="60"
              value={targets.proteinPercent}
              onChange={(e) => handleMacroChange('proteinPercent', e.target.value)}
              className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
          </div>

          {/* Fat */}
          <div className="bg-amber-50 rounded-lg p-4">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-amber-700">Fat</span>
              <span className="text-sm font-bold text-amber-700">{targets.fatPercent}% ({macroGrams.fat}g)</span>
            </div>
            <input
              type="range"
              min="10"
              max="70"
              value={targets.fatPercent}
              onChange={(e) => handleMacroChange('fatPercent', e.target.value)}
              className="w-full h-2 bg-amber-200 rounded-lg appearance-none cursor-pointer accent-amber-500"
            />
          </div>
        </div>
      </section>

      {/* Additional Targets */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Target className="w-5 h-5 text-sage-600" />
          Additional Targets
        </h3>
        <div className="grid grid-cols-2 gap-4">
          {/* Fiber */}
          <div className="bg-white border border-sage-200 rounded-lg p-4">
            <label className="text-sm text-sage-600 mb-2 block">Fiber (g/day)</label>
            <input
              type="number"
              value={targets.fiber}
              onChange={(e) => setTargets(prev => ({ ...prev, fiber: parseInt(e.target.value) || 0 }))}
              className="w-full text-xl font-bold text-sage-900 border-b-2 border-sage-300 focus:border-sage-500 focus:outline-none"
            />
          </div>
          {/* Water */}
          <div className="bg-white border border-sage-200 rounded-lg p-4">
            <label className="text-sm text-sage-600 mb-2 block flex items-center gap-1">
              <Droplets className="w-4 h-4 text-blue-500" />
              Water (L/day)
            </label>
            <input
              type="number"
              step="0.5"
              value={targets.water}
              onChange={(e) => setTargets(prev => ({ ...prev, water: parseFloat(e.target.value) || 0 }))}
              className="w-full text-xl font-bold text-sage-900 border-b-2 border-sage-300 focus:border-sage-500 focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* Meal Distribution */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Utensils className="w-5 h-5 text-sage-600" />
          Meal Distribution
        </h3>

        {/* Meals per day selector */}
        <div className="mb-4">
          <label className="text-sm text-sage-600 mb-2 block">Meals per day</label>
          <div className="flex gap-2">
            {[3, 4, 5, 6].map(num => (
              <button
                key={num}
                onClick={() => handleMealsPerDayChange(num)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  targets.mealsPerDay === num
                    ? 'bg-sage-500 text-white'
                    : 'bg-sage-100 text-sage-700 hover:bg-sage-200'
                }`}
              >
                {num}
              </button>
            ))}
          </div>
        </div>

        {/* Meal distribution sliders */}
        <div className="space-y-3">
          {targets.mealDistribution.map(meal => {
            const mealCalories = Math.round(targets.calories * (meal.percentage / 100))
            return (
              <div key={meal.id} className="bg-white border border-sage-200 rounded-lg p-4">
                <div className="flex justify-between mb-2">
                  <span className="text-sm font-medium text-sage-700">{meal.label}</span>
                  <span className="text-sm text-sage-600">{meal.percentage}% ({mealCalories} kcal)</span>
                </div>
                <input
                  type="range"
                  min="5"
                  max="50"
                  value={meal.percentage}
                  onChange={(e) => handleMealDistributionChange(meal.id, e.target.value)}
                  className="w-full h-2 bg-sage-200 rounded-lg appearance-none cursor-pointer accent-sage-500"
                />
              </div>
            )
          })}
        </div>
      </section>

      {/* Save Button */}
      <div className="flex items-center gap-4 pt-4 border-t border-sage-200">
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
              Save Targets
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
    </div>
  )
}

export default NutritionTargetsTab
