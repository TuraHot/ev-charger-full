import { useState, useEffect, FormEvent, ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiEdit2 } from 'react-icons/fi'
import './Profile.css'
import api from '../../api/axios'
import { ProfileData } from '../../types'
import { Alert } from '../../utils/Alert'

import Navbar from '../../components/Navbar'

function Profile() {
  const navigate = useNavigate()
  const [profile, setProfile] = useState<ProfileData>({
    firstName: '', lastName: '',email: '' , phone: '',
  })
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile')
        const data = res.data
        setProfile({
          firstName: data.firstName ?? '',
          lastName: data.lastName ?? '',
          email: data.userEmail ?? '',
          phone: data.userPhoneNO ?? '',
        })
      } catch {
        console.warn('ใช้ข้อมูล mock')
      } finally {
        setLoading(false)
      }
    }
    fetchProfile()
  }, [])

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setProfile({ ...profile, [e.target.id]: e.target.value })
  }

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    try {
      await api.put('/users/profile', {
        firstName: profile.firstName,
        lastName: profile.lastName,
      })
      await Alert.showSuccess('สำเร็จ', 'บันทึกข้อมูลสำเร็จ!')
      setIsEditing(false)
    } catch {
      Alert.showError('ข้อผิดพลาด', 'ไม่สามารถบันทึกข้อมูลได้')
    }
  }

  const fields: { id: keyof ProfileData; label: string }[] = [
    { id: 'firstName', label: 'ชื่อ' },
    { id: 'lastName', label: 'นามสกุล' },
    { id: 'email', label: 'อีเมล' },
    { id: 'phone', label: 'เบอร์โทรศัพท์' },
  ]

  if (loading) return <div style={{ textAlign: 'center', padding: '2rem' }}>กำลังโหลด...</div>

  return (
    <div className="profile-container">
      <Navbar header="โปรไฟล์" type="back" rightIcon={<FiEdit2 className="edit-icon" onClick={() => setIsEditing(!isEditing)} />} />

      <div className="profile-avatar">
        <div className="avatar-circle">
          <span className="avatar-initial">{profile.firstName?.[0]?.toUpperCase() ?? 'U'}</span>
        </div>
        <p className="avatar-name">{profile.firstName} {profile.lastName}</p>
      </div>

      <form className="profile-form" onSubmit={handleSave}>
        {fields.map(({ id, label }) => (
          <div className="field-group" key={id}>
            <label htmlFor={id} className="field-label">{label}</label>
            <input
              id={id}
              type={'text'}
              className="field-input"
              value={profile[id]}
              onChange={handleChange}
              disabled={!isEditing || id === 'email' || id === 'phone'}
            />
          </div>
        ))}

        {isEditing && (
          <button type="submit" className="save-button">บันทึกการเปลี่ยนแปลง</button>
        )}
      </form>
    </div>
  )
}

export default Profile