import './App.css'
import { useMemo, useState } from 'react'

export default function App() {
  const initialForm = {
    gender: '',
    ageGroup: '',
    maritalStatus: '',
    occupation: '',
    hotspot: false,

    mentalProblem: false,
    domesticViolence: false,
    relationshipStress: false,
    chronicIllness: false,
    substanceAbuse: false,

    // Female-sensitive
    neglectAbandonment: false,
    verbalHumiliation: false,
    householdConflict: false,

    // Male-sensitive
    financialPressure: false,
    unstableIncome: false,
    familyResponsibilityStress: false,

    // Youth / student
    studyPressure: false,
    socialIsolation: false,

    // Override
    directSuicidalExpression: false,
    meansPrepared: false,
    recentAttempt: false,
    severeViolence: false,
    weakSupervision: false,
  }

  const [form, setForm] = useState(initialForm)

  const update = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  const resetForm = () => setForm(initialForm)

  const profileScores = useMemo(() => {
    let rows = []

    if (form.ageGroup === '16-25') {
      rows.push({ category: 'Age', factor: '16–25 years', score: 3 })
    } else if (form.ageGroup === '25-40') {
      rows.push({ category: 'Age', factor: '25–40 years', score: 2 })
    } else if (form.ageGroup === '40-65') {
      rows.push({ category: 'Age', factor: '40–65 years', score: 1 })
    } else if (form.ageGroup) {
      rows.push({ category: 'Age', factor: 'Other age group', score: 0 })
    }

    if (form.maritalStatus === 'married') {
      rows.push({ category: 'Marital Status', factor: 'Married', score: 2 })
    } else if (form.maritalStatus) {
      rows.push({ category: 'Marital Status', factor: 'Unmarried / other', score: 0 })
    }

    const occupationMap = {
      agri: { label: 'Agriculture-based', score: 2 },
      unemployed: { label: 'Unemployed', score: 2 },
      homemaker: { label: 'Homemaker / housewife', score: 2 },
      student: { label: 'Student', score: 1 },
      dailyWage: { label: 'Daily wage worker', score: 1 },
      other: { label: 'Other occupation', score: 0 },
    }

    if (form.occupation) {
      const occ = occupationMap[form.occupation]
      rows.push({
        category: 'Occupation',
        factor: occ.label,
        score: occ.score,
      })
    }

    rows.push({
      category: 'Location',
      factor: form.hotspot
        ? 'Butwal / Tilottama / Sainamaina hotspot linked'
        : 'No hotspot selected',
      score: form.hotspot ? 1 : 0,
    })

    return rows
  }, [form.ageGroup, form.maritalStatus, form.occupation, form.hotspot])

  const mainRiskRows = useMemo(() => {
    const rows = []

    if (form.mentalProblem) {
      rows.push({ category: 'Main Risk', factor: 'Mental problem or severe distress', score: 4 })
    }
    if (form.domesticViolence) {
      rows.push({ category: 'Main Risk', factor: 'Domestic violence / severe family conflict', score: 3 })
    }
    if (form.relationshipStress) {
      rows.push({ category: 'Main Risk', factor: 'Relationship stress / breakup', score: 1 })
    }
    if (form.chronicIllness) {
      rows.push({ category: 'Main Risk', factor: 'Chronic or serious illness', score: 1 })
    }
    if (form.substanceAbuse) {
      rows.push({ category: 'Main Risk', factor: 'Substance abuse / addiction concern', score: 1 })
    }

    return rows
  }, [form])

  const genderBranchRows = useMemo(() => {
    const rows = []

    if (form.gender === 'female') {
      if (form.neglectAbandonment) {
        rows.push({ category: 'Female Context', factor: 'Neglect / abandonment', score: 1 })
      }
      if (form.verbalHumiliation) {
        rows.push({ category: 'Female Context', factor: 'Verbal abuse / humiliation', score: 1 })
      }
      if (form.householdConflict) {
        rows.push({ category: 'Female Context', factor: 'Repeated household conflict', score: 1 })
      }
    }

    if (form.gender === 'male') {
      if (form.financialPressure) {
        rows.push({ category: 'Male Context', factor: 'Financial pressure', score: 1 })
      }
      if (form.unstableIncome) {
        rows.push({ category: 'Male Context', factor: 'Unstable income / work insecurity', score: 1 })
      }
      if (form.familyResponsibilityStress) {
        rows.push({ category: 'Male Context', factor: 'Family responsibility stress', score: 1 })
      }
    }

    if (form.ageGroup === '16-25' || form.occupation === 'student') {
      if (form.studyPressure) {
        rows.push({ category: 'Youth / Student Context', factor: 'Study pressure / academic stress', score: 1 })
      }
      if (form.socialIsolation) {
        rows.push({ category: 'Youth / Student Context', factor: 'Social isolation', score: 1 })
      }
    }

    return rows
  }, [form])

  const overrideRows = useMemo(() => {
    const rows = []
    if (form.directSuicidalExpression) {
      rows.push({ category: 'Override', factor: 'Direct suicidal expression', score: 'Override' })
    }
    if (form.meansPrepared) {
      rows.push({ category: 'Override', factor: 'Means prepared / method arranged', score: 'Override' })
    }
    if (form.recentAttempt) {
      rows.push({ category: 'Override', factor: 'Recent attempt / very recent self-harm', score: 'Override' })
    }
    if (form.severeViolence) {
      rows.push({ category: 'Override', factor: 'Severe violence / immediate danger at home', score: 'Override' })
    }
    if (form.weakSupervision) {
      rows.push({ category: 'Override', factor: 'Isolation with weak family supervision', score: 'Override' })
    }
    return rows
  }, [form])

  const totalScore = useMemo(() => {
    const numericRows = [...profileScores, ...mainRiskRows, ...genderBranchRows]
    return numericRows.reduce((sum, row) => sum + row.score, 0)
  }, [profileScores, mainRiskRows, genderBranchRows])

  const hasOverride = overrideRows.length > 0

  const riskLevel = useMemo(() => {
    if (hasOverride) return 'Immediate High Risk'
    if (totalScore >= 10) return 'Very High Risk'
    if (totalScore >= 7) return 'High Risk'
    if (totalScore >= 4) return 'Moderate Risk'
    return 'Low Risk'
  }, [totalScore, hasOverride])

  const riskClassName = useMemo(() => {
    if (riskLevel === 'Immediate High Risk' || riskLevel === 'Very High Risk') return 'risk-red'
    if (riskLevel === 'High Risk') return 'risk-orange'
    if (riskLevel === 'Moderate Risk') return 'risk-yellow'
    return 'risk-green'
  }, [riskLevel])

  const matrixRows = [...profileScores, ...mainRiskRows, ...genderBranchRows, ...overrideRows]

  return (
    <div className="app-shell">
      <div className="container">
        <header className="hero">
          <p className="eyebrow">Mobile Friendly Screening Interface</p>
          <h1>Suicide Prevention(Risk Calculation App)- for Rupandehi</h1>
          <p className="hero-text">
            A simple screening tool based on profile, major risk factors, gender-sensitive context,
            domestic violence linkage, and emergency override conditions.
          </p>
        </header>

        <div className="notice">
          <strong>Important Notice:</strong> This is not correct as a scientific or validated
          prediction model. It should not be used in FIR or for diagnosis. Only for screening purpose.
        </div>

        <div className="layout">
          <div className="left-column">
            <section className="card">
              <h2>1. Basic Profile</h2>

              <div className="group">
                <label>Gender</label>
                <select value={form.gender} onChange={(e) => update('gender', e.target.value)}>
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other / not stated</option>
                </select>
              </div>

              <div className="group">
                <label>Age Group</label>
                <select value={form.ageGroup} onChange={(e) => update('ageGroup', e.target.value)}>
                  <option value="">Select age group</option>
                  <option value="16-25">16–25 years</option>
                  <option value="25-40">25–40 years</option>
                  <option value="40-65">40–65 years</option>
                  <option value="other">Other age group</option>
                </select>
              </div>

              <div className="group">
                <label>Marital Status</label>
                <select value={form.maritalStatus} onChange={(e) => update('maritalStatus', e.target.value)}>
                  <option value="">Select marital status</option>
                  <option value="married">Married</option>
                  <option value="unmarried">Unmarried / other</option>
                </select>
              </div>

              <div className="group">
                <label>Occupation</label>
                <select value={form.occupation} onChange={(e) => update('occupation', e.target.value)}>
                  <option value="">Select occupation</option>
                  <option value="agri">Agriculture-based</option>
                  <option value="unemployed">Unemployed</option>
                  <option value="homemaker">Homemaker / housewife</option>
                  <option value="student">Student</option>
                  <option value="dailyWage">Daily wage worker</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.hotspot}
                  onChange={(e) => update('hotspot', e.target.checked)}
                />
                <span>Case linked to Butwal / Tilottama / Sainamaina hotspot area</span>
              </label>
            </section>

            <section className="card">
              <h2>2. Main Risk Factors</h2>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.mentalProblem}
                  onChange={(e) => update('mentalProblem', e.target.checked)}
                />
                <span>Mental problem or severe psychological distress (+4)</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.domesticViolence}
                  onChange={(e) => update('domesticViolence', e.target.checked)}
                />
                <span>Domestic violence or severe family conflict (+3)</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.relationshipStress}
                  onChange={(e) => update('relationshipStress', e.target.checked)}
                />
                <span>Relationship stress or breakup (+1)</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.chronicIllness}
                  onChange={(e) => update('chronicIllness', e.target.checked)}
                />
                <span>Chronic or serious illness (+1)</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.substanceAbuse}
                  onChange={(e) => update('substanceAbuse', e.target.checked)}
                />
                <span>Substance abuse / addiction concern (+1)</span>
              </label>
            </section>

            {form.gender === 'female' && (
              <section className="card">
                <h2>3. Female-sensitive Questions</h2>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.neglectAbandonment}
                    onChange={(e) => update('neglectAbandonment', e.target.checked)}
                  />
                  <span>Neglect / abandonment (+1)</span>
                </label>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.verbalHumiliation}
                    onChange={(e) => update('verbalHumiliation', e.target.checked)}
                  />
                  <span>Verbal abuse / humiliation (+1)</span>
                </label>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.householdConflict}
                    onChange={(e) => update('householdConflict', e.target.checked)}
                  />
                  <span>Repeated household conflict (+1)</span>
                </label>
              </section>
            )}

            {form.gender === 'male' && (
              <section className="card">
                <h2>3. Male-sensitive Questions</h2>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.financialPressure}
                    onChange={(e) => update('financialPressure', e.target.checked)}
                  />
                  <span>Financial pressure (+1)</span>
                </label>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.unstableIncome}
                    onChange={(e) => update('unstableIncome', e.target.checked)}
                  />
                  <span>Unstable income / work insecurity (+1)</span>
                </label>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.familyResponsibilityStress}
                    onChange={(e) => update('familyResponsibilityStress', e.target.checked)}
                  />
                  <span>Family responsibility stress (+1)</span>
                </label>
              </section>
            )}

            {(form.ageGroup === '16-25' || form.occupation === 'student') && (
              <section className="card">
                <h2>4. Youth / Student Questions</h2>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.studyPressure}
                    onChange={(e) => update('studyPressure', e.target.checked)}
                  />
                  <span>Study pressure / academic stress (+1)</span>
                </label>

                <label className="check-row">
                  <input
                    type="checkbox"
                    checked={form.socialIsolation}
                    onChange={(e) => update('socialIsolation', e.target.checked)}
                  />
                  <span>Social isolation (+1)</span>
                </label>
              </section>
            )}

            <section className="card">
              <h2>5. Immediate Police Safety Override</h2>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.directSuicidalExpression}
                  onChange={(e) => update('directSuicidalExpression', e.target.checked)}
                />
                <span>Direct suicidal expression</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.meansPrepared}
                  onChange={(e) => update('meansPrepared', e.target.checked)}
                />
                <span>Means prepared / method arranged</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.recentAttempt}
                  onChange={(e) => update('recentAttempt', e.target.checked)}
                />
                <span>Recent attempt / very recent self-harm event</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.severeViolence}
                  onChange={(e) => update('severeViolence', e.target.checked)}
                />
                <span>Severe violence / immediate danger at home</span>
              </label>

              <label className="check-row">
                <input
                  type="checkbox"
                  checked={form.weakSupervision}
                  onChange={(e) => update('weakSupervision', e.target.checked)}
                />
                <span>Isolation with weak family supervision</span>
              </label>
            </section>
          </div>

          <div className="right-column">
            <section className={`card result-card ${riskClassName}`}>
              <h2>Calculated Result</h2>
              <div className="score">{totalScore}</div>
              <div className="risk-pill">{riskLevel}</div>

              <div className="bands">
                <div>0–3 = Low Risk</div>
                <div>4–6 = Moderate Risk</div>
                <div>7–9 = High Risk</div>
                <div>10+ = Very High Risk</div>
                <div>Any override = Immediate High Risk</div>
              </div>
            </section>

            <section className="card">
              <h2>Risk Matrix</h2>
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Category</th>
                      <th>Factor</th>
                      <th>Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {matrixRows.length === 0 ? (
                      <tr>
                        <td colSpan="3" className="empty-cell">
                          No inputs selected yet.
                        </td>
                      </tr>
                    ) : (
                      matrixRows.map((row, index) => (
                        <tr key={`${row.category}-${index}`}>
                          <td>{row.category}</td>
                          <td>{row.factor}</td>
                          <td>{row.score}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <h2>Model Flow Used</h2>
              <ol className="flow-list">
                <li>Basic profile</li>
                <li>Main risk factors</li>
                <li>Gender-sensitive questions</li>
                <li>Youth / student branch</li>
                <li>Safety override check</li>
                <li>Final risk level + matrix</li>
              </ol>
            </section>

            <button className="reset-btn" onClick={resetForm}>
              Reset Form
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}