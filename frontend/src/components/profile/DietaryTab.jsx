import { useState, useEffect } from 'react'
import {
  Check,
  Save,
  Loader2,
  X,
  Plus,
  Beef,
  Leaf,
  Fish,
  Flame,
  Apple,
  Wheat,
  Salad,
  UtensilsCrossed,
  AlertTriangle,
  Ban,
} from 'lucide-react'
import { authFetch, getApiUrl } from '../../services/api'

// Diet type options with icons
const DIET_TYPES = [
  { id: 'omnivore', label: 'Omnivore', icon: Beef, description: 'Eats all foods' },
  { id: 'vegetarian', label: 'Vegetarian', icon: Leaf, description: 'No meat or fish' },
  { id: 'vegan', label: 'Vegan', icon: Salad, description: 'No animal products' },
  { id: 'pescatarian', label: 'Pescatarian', icon: Fish, description: 'Fish but no meat' },
  { id: 'keto', label: 'Keto', icon: Flame, description: 'High fat, low carb' },
  { id: 'paleo', label: 'Paleo', icon: Apple, description: 'Whole foods only' },
  { id: 'mediterranean', label: 'Mediterranean', icon: Wheat, description: 'Plant-based focus' },
  { id: 'low_carb', label: 'Low-carb', icon: UtensilsCrossed, description: 'Reduced carbohydrates' },
  { id: 'custom', label: 'Custom', icon: UtensilsCrossed, description: 'Your own diet' },
]

// Common allergies
const COMMON_ALLERGIES = [
  { id: 'nuts', label: 'Nuts' },
  { id: 'dairy', label: 'Dairy' },
  { id: 'gluten', label: 'Gluten' },
  { id: 'shellfish', label: 'Shellfish' },
  { id: 'eggs', label: 'Eggs' },
  { id: 'soy', label: 'Soy' },
  { id: 'fish', label: 'Fish' },
]

// Common food dislikes
const COMMON_DISLIKES = [
  'Mushrooms',
  'Olives',
  'Onions',
  'Cilantro',
  'Tomatoes',
  'Bell Peppers',
  'Broccoli',
  'Spinach',
  'Avocado',
  'Mayonnaise',
]

function DietaryTab() {
  const [isLoading, setIsLoading] = useState(true)
  const [dietType, setDietType] = useState('omnivore')
  const [allergies, setAllergies] = useState([])
  const [customAllergies, setCustomAllergies] = useState([])
  const [newCustomAllergy, setNewCustomAllergy] = useState('')
  const [showCustomAllergyInput, setShowCustomAllergyInput] = useState(false)
  const [dislikes, setDislikes] = useState([])
  const [newDislike, setNewDislike] = useState('')
  const [showDislikeInput, setShowDislikeInput] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [showSaved, setShowSaved] = useState(false)

  // Load dietary preferences on mount
  useEffect(() => {
    loadPreferences()
  }, [])

  const loadPreferences = async () => {
    setIsLoading(true)
    const token = localStorage.getItem('access_token')

    if (!token) {
      setIsLoading(false)
      return
    }

    try {
      const response = await authFetch(getApiUrl('/api/v1/profile/dietary'))

      if (response.ok) {
        const data = await response.json()
        setDietType(data.diet_type || 'omnivore')
        setAllergies(data.allergies || [])
        setCustomAllergies(data.custom_allergies || [])
        setDislikes(data.dislikes || [])
      }
    } catch (error) {
      console.error('Error loading dietary preferences:', error)
    }

    setIsLoading(false)
  }

  // Toggle allergy selection
  const toggleAllergy = (allergyId) => {
    setAllergies(prev =>
      prev.includes(allergyId)
        ? prev.filter(a => a !== allergyId)
        : [...prev, allergyId]
    )
  }

  // Add custom allergy
  const addCustomAllergy = () => {
    if (newCustomAllergy.trim() && !customAllergies.includes(newCustomAllergy.trim())) {
      setCustomAllergies(prev => [...prev, newCustomAllergy.trim()])
      setNewCustomAllergy('')
      setShowCustomAllergyInput(false)
    }
  }

  // Remove custom allergy
  const removeCustomAllergy = (allergy) => {
    setCustomAllergies(prev => prev.filter(a => a !== allergy))
  }

  // Toggle dislike from common list
  const toggleDislike = (item) => {
    setDislikes(prev =>
      prev.includes(item)
        ? prev.filter(d => d !== item)
        : [...prev, item]
    )
  }

  // Add custom dislike
  const addCustomDislike = () => {
    if (newDislike.trim() && !dislikes.includes(newDislike.trim())) {
      setDislikes(prev => [...prev, newDislike.trim()])
      setNewDislike('')
      setShowDislikeInput(false)
    }
  }

  // Remove dislike
  const removeDislike = (item) => {
    setDislikes(prev => prev.filter(d => d !== item))
  }

  // Handle save
  const handleSave = async () => {
    setIsSaving(true)

    try {
      const response = await authFetch(getApiUrl('/api/v1/profile/dietary'), {
        method: 'PUT',
        body: JSON.stringify({
          diet_type: dietType,
          allergies,
          custom_allergies: customAllergies,
          dislikes,
        }),
      })

      if (response.ok) {
        setShowSaved(true)
        setTimeout(() => setShowSaved(false), 2000)
      } else {
        console.error('Failed to save dietary preferences')
      }
    } catch (error) {
      console.error('Error saving dietary preferences:', error)
    }

    setIsSaving(false)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-8 h-8 text-sage-500 animate-spin" />
        <span className="ml-3 text-sage-600">Loading preferences...</span>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Diet Type Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <UtensilsCrossed className="w-5 h-5 text-sage-600" />
          Diet Type
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {DIET_TYPES.map(diet => {
            const Icon = diet.icon
            const isSelected = dietType === diet.id
            return (
              <button
                key={diet.id}
                onClick={() => setDietType(diet.id)}
                className={`relative p-4 rounded-xl border-2 transition-all text-left ${
                  isSelected
                    ? 'border-sage-500 bg-sage-50 ring-2 ring-sage-500 ring-opacity-20'
                    : 'border-sage-200 bg-white hover:border-sage-300 hover:bg-sage-50'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-2 right-2">
                    <Check className="w-4 h-4 text-sage-600" />
                  </div>
                )}
                <div className={`p-2 rounded-lg w-fit mb-2 ${isSelected ? 'bg-sage-200' : 'bg-sage-100'}`}>
                  <Icon className={`w-5 h-5 ${isSelected ? 'text-sage-700' : 'text-sage-500'}`} />
                </div>
                <p className={`font-medium ${isSelected ? 'text-sage-900' : 'text-sage-700'}`}>
                  {diet.label}
                </p>
                <p className="text-xs text-sage-500 mt-0.5">{diet.description}</p>
              </button>
            )
          })}
        </div>
      </section>

      {/* Allergies & Intolerances Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-500" />
          Allergies & Intolerances
        </h3>

        {/* Common allergies as checkboxes */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 mb-4">
          {COMMON_ALLERGIES.map(allergy => {
            const isChecked = allergies.includes(allergy.id)
            return (
              <label
                key={allergy.id}
                className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                  isChecked
                    ? 'border-orange-300 bg-orange-50'
                    : 'border-sage-200 bg-white hover:border-sage-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isChecked}
                  onChange={() => toggleAllergy(allergy.id)}
                  className="w-4 h-4 text-orange-500 border-sage-300 rounded focus:ring-orange-500"
                />
                <span className={`text-sm ${isChecked ? 'text-orange-700 font-medium' : 'text-sage-700'}`}>
                  {allergy.label}
                </span>
              </label>
            )
          })}
        </div>

        {/* Custom allergies as tags */}
        {customAllergies.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {customAllergies.map(allergy => (
              <span
                key={allergy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-orange-100 text-orange-700 rounded-full text-sm"
              >
                {allergy}
                <button
                  onClick={() => removeCustomAllergy(allergy)}
                  className="p-0.5 hover:bg-orange-200 rounded-full"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Add custom allergy */}
        {showCustomAllergyInput ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={newCustomAllergy}
              onChange={(e) => setNewCustomAllergy(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCustomAllergy()}
              placeholder="Enter allergy..."
              className="flex-1 px-3 py-2 text-sm border border-sage-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              autoFocus
            />
            <button
              onClick={addCustomAllergy}
              className="px-3 py-2 bg-sage-500 text-white rounded-lg hover:bg-sage-600"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowCustomAllergyInput(false)
                setNewCustomAllergy('')
              }}
              className="px-3 py-2 border border-sage-300 text-sage-600 rounded-lg hover:bg-sage-50"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowCustomAllergyInput(true)}
            className="inline-flex items-center gap-2 text-sm text-sage-600 hover:text-sage-800"
          >
            <Plus className="w-4 h-4" />
            Add custom allergy
          </button>
        )}
      </section>

      {/* Food Dislikes Section */}
      <section>
        <h3 className="text-lg font-semibold text-sage-900 mb-4 flex items-center gap-2">
          <Ban className="w-5 h-5 text-red-500" />
          Food Dislikes
        </h3>

        {/* Selected dislikes as removable tags */}
        {dislikes.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {dislikes.map(item => (
              <span
                key={item}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-100 text-red-700 rounded-full text-sm font-medium"
              >
                {item}
                <button
                  onClick={() => removeDislike(item)}
                  className="p-0.5 hover:bg-red-200 rounded-full transition-colors"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}
          </div>
        )}

        {/* Common dislikes as clickable chips */}
        <p className="text-sm text-sage-600 mb-2">Click to add/remove:</p>
        <div className="flex flex-wrap gap-2 mb-4">
          {COMMON_DISLIKES.map(item => {
            const isSelected = dislikes.includes(item)
            return (
              <button
                key={item}
                onClick={() => toggleDislike(item)}
                className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                  isSelected
                    ? 'bg-red-100 text-red-700 ring-2 ring-red-300'
                    : 'bg-sage-100 text-sage-600 hover:bg-sage-200'
                }`}
              >
                {isSelected && <Check className="w-3 h-3 inline mr-1" />}
                {item}
              </button>
            )
          })}
        </div>

        {/* Add custom dislike */}
        {showDislikeInput ? (
          <div className="flex gap-2">
            <input
              type="text"
              value={newDislike}
              onChange={(e) => setNewDislike(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && addCustomDislike()}
              placeholder="Enter food item..."
              className="flex-1 px-3 py-2 text-sm border border-sage-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sage-500"
              autoFocus
            />
            <button
              onClick={addCustomDislike}
              className="px-3 py-2 bg-sage-500 text-white rounded-lg hover:bg-sage-600"
            >
              Add
            </button>
            <button
              onClick={() => {
                setShowDislikeInput(false)
                setNewDislike('')
              }}
              className="px-3 py-2 border border-sage-300 text-sage-600 rounded-lg hover:bg-sage-50"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            onClick={() => setShowDislikeInput(true)}
            className="inline-flex items-center gap-2 text-sm text-sage-600 hover:text-sage-800"
          >
            <Plus className="w-4 h-4" />
            Add custom dislike
          </button>
        )}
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
              Save Preferences
            </>
          )}
        </button>

        {showSaved && (
          <span className="inline-flex items-center gap-1.5 text-green-600 font-medium animate-fade-in">
            <Check className="w-4 h-4" />
            Saved!
          </span>
        )}
      </div>
    </div>
  )
}

export default DietaryTab
