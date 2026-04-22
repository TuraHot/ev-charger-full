export const getStatusBadge = (status: string): string => {
  const s = status.toLowerCase()
  if (s.includes('confirmed') || s.includes('available') || s.includes('completed') || s === 'เสร็จสิ้น' || s === 'พร้อมใช้งาน' || s === 'success') return 'success'
  if (s.includes('occupied') || s.includes('charging') || s === 'กำลังชาร์จ' || s === 'กำลังใช้งาน' || s === 'pending') return 'warning'
  if (s.includes('offline') || s.includes('cancelled') || s.includes('error') || s === 'ปิดการใช้งาน' || s === 'failed') return 'danger'
  if (s.includes('maintenance')) return 'secondary'
  return 'primary'
}

export const formatDate = (dateString?: string): string => {
  if (!dateString) return '-'
  try {
    const date = new Date(dateString)
    const day = date.getDate().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const year = date.getFullYear()
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${day}/${month}/${year} ${hours}:${minutes}`
  } catch {
    return dateString
  }
}
