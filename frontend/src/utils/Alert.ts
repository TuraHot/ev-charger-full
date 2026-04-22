import Swal from 'sweetalert2'
import withReactContent from 'sweetalert2-react-content'
import './Alert.css'

const MySwal = withReactContent(Swal)

const glassTheme = {
  background: 'rgba(25, 25, 28, 0.85)',
  color: '#ffffff',
  backdrop: 'rgba(0, 0, 0, 0.5)',
  customClass: {
    popup: 'glass-alert-popup',
    title: 'glass-alert-title',
    htmlContainer: 'glass-alert-text',
    confirmButton: 'glass-btn-confirm',
    cancelButton: 'glass-btn-cancel'
  }
}

export const Alert = {
  // --- Toast Configurations --- //
  toastSuccess: (message: string) => {
    return MySwal.fire({
      ...glassTheme,
      backdrop: false,
      toast: true,
      position: 'top-end',
      icon: 'success',
      title: message,
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      customClass: {
        ...glassTheme.customClass,
        popup: 'glass-toast-popup'
      }
    })
  },
  
  toastError: (message: string) => {
    return MySwal.fire({
      ...glassTheme,
      backdrop: false,
      toast: true,
      position: 'top-end',
      icon: 'error',
      title: message,
      showConfirmButton: false,
      timer: 4000,
      timerProgressBar: true,
      customClass: {
        ...glassTheme.customClass,
        popup: 'glass-toast-popup'
      }
    })
  },

  // --- Popup Configurations --- //
  showSuccess: (title: string, text?: string) => {
    return MySwal.fire({
      ...glassTheme,
      icon: 'success',
      title,
      text,
      confirmButtonColor: '#4CAF50',
    })
  },

  showError: (title: string, text?: string) => {
    return MySwal.fire({
      ...glassTheme,
      icon: 'error',
      title,
      text,
      confirmButtonColor: '#F44336',
    })
  },

  showConfirm: (title: string, text?: string) => {
    return MySwal.fire({
      ...glassTheme,
      icon: 'warning',
      title,
      text,
      showCancelButton: true,
      confirmButtonColor: '#4CAF50',
      cancelButtonColor: '#F44336',
      confirmButtonText: 'ตกลง',
      cancelButtonText: 'ยกเลิก'
    })
  }
}
